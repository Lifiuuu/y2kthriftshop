<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Store;
use App\Services\GeospatialService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class ProductController extends Controller
{
    /**
     * GET /api/products
     * Public geo-filtered product listing for consumers.
     * Query params: lat, lng, radius (km, default 50), category, search, page
     */
    public function index(Request $request): JsonResponse
    {
        $lat      = (float) $request->input('lat', 0);
        $lng      = (float) $request->input('lng', 0);
        $radius   = (float) $request->input('radius', 50);
        $category = $request->input('category');
        $search   = $request->input('search');

        $useGeo = $lat !== 0.0 && $lng !== 0.0;

        $query = Product::query()
            ->active()
            ->join('stores', 'products.store_id', '=', 'stores.id')
            ->where('stores.verified', true)
            ->select(
                'products.*',
                'stores.store_name',
                'stores.address',
                'stores.location_lat',
                'stores.location_long',
            );

        // Geospatial filtering
        if ($useGeo) {
            $bbox = GeospatialService::boundingBox($lat, $lng, $radius);
            $query->whereBetween('stores.location_lat', [$bbox['lat_min'], $bbox['lat_max']])
                  ->whereBetween('stores.location_long', [$bbox['lon_min'], $bbox['lon_max']]);

            // Add precise Haversine distance as computed column and filter
            $haversine = GeospatialService::haversineSql($lat, $lng, 'stores.location_lat', 'stores.location_long');
            $query->addSelect(DB::raw("{$haversine} AS distance_km"))
                  ->whereRaw("({$haversine}) <= ?", [$radius])
                  ->orderBy(DB::raw($haversine));
        } else {
            $query->addSelect(DB::raw('NULL AS distance_km'))
                  ->orderBy('products.created_at', 'desc');
        }

        if ($category) {
            $query->where('products.category', $category);
        }

        if ($search) {
            $query->where('products.name', 'ILIKE', "%{$search}%");
        }

        $products = $query->paginate(20);

        return response()->json($products);
    }

    /**
     * GET /api/products/{id}
     * Public product detail.
     */
    public function show(string $id): JsonResponse
    {
        $product = Product::where('id', $id)
            ->with('store:id,store_name,address,description,location_lat,location_long,owner_id')
            ->firstOrFail();

        return response()->json(['product' => $product]);
    }

    /**
     * GET /api/supplier/products
     * Supplier's own product list (authenticated).
     */
    public function supplierIndex(Request $request): JsonResponse
    {
        $profile = $request->get('auth_profile');
        $store = Store::where('owner_id', $profile->id)->firstOrFail();

        $products = Product::where('store_id', $store->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json(['products' => $products]);
    }

    /**
     * POST /api/supplier/products
     * Create a new product. Supplier must be verified.
     */
    public function store(Request $request): JsonResponse
    {
        $profile = $request->get('auth_profile');
        $store = Store::where('owner_id', $profile->id)->firstOrFail();

        if (!$store->verified) {
            return response()->json(['error' => 'Toko Anda belum diverifikasi oleh admin.'], 403);
        }

        $validator = Validator::make($request->all(), [
            'name'     => 'required|string|max:255',
            'category' => 'required|string|max:100',
            'price'    => 'required|numeric|min:0.01',
            'stock'    => 'required|integer|min:0',
            'unit'     => 'nullable|string|max:30',
            'description' => 'nullable|string',
            'image_url' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $imageUrl = $request->input('image_url');

        $product = Product::create([
            'store_id'    => $store->id,
            'name'        => $request->name,
            'category'    => $request->category,
            'price'       => $request->price,
            'stock'       => $request->stock,
            'unit'        => $request->unit ?? 'kg',
            'description' => $request->description,
            'image_url'   => $imageUrl,
            'is_active'   => $request->stock > 0,
        ]);

        return response()->json(['product' => $product], 201);
    }

    /**
     * PUT /api/supplier/products/{id}
     * Update a product. Only the owning supplier can update.
     */
    public function update(Request $request, string $id): JsonResponse
    {
        $profile = $request->get('auth_profile');
        $store = Store::where('owner_id', $profile->id)->firstOrFail();

        $product = Product::where('id', $id)->where('store_id', $store->id)->firstOrFail();

        $validator = Validator::make($request->all(), [
            'name'     => 'sometimes|required|string|max:255',
            'category' => 'sometimes|required|string|max:100',
            'price'    => 'sometimes|required|numeric|min:0.01',
            'stock'    => 'sometimes|required|integer|min:0',
            'unit'     => 'nullable|string|max:30',
            'description' => 'nullable|string',
            'image_url' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $data = $request->only(['name', 'category', 'price', 'stock', 'unit', 'description', 'image_url']);
        if (isset($data['stock'])) {
            $data['is_active'] = $data['stock'] > 0;
        }
        $product->update($data);

        return response()->json(['product' => $product]);
    }

    /**
     * DELETE /api/supplier/products/{id}
     * Soft-delete: set is_active = false.
     */
    public function destroy(Request $request, string $id): JsonResponse
    {
        $profile = $request->get('auth_profile');
        $store = Store::where('owner_id', $profile->id)->firstOrFail();

        $product = Product::where('id', $id)->where('store_id', $store->id)->firstOrFail();
        $product->update(['is_active' => false]);

        return response()->json(['message' => 'Produk berhasil dihapus.']);
    }
}
