<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    /**
     * GET /api/categories
     * Public listing of all product categories.
     */
    public function index(): JsonResponse
    {
        $categories = Category::orderBy('name')->get();
        return response()->json(['categories' => $categories]);
    }

    /**
     * POST /api/admin/categories
     * Admin: create a new category.
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:100',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $slug = Str::slug($request->name);

        if (Category::where('slug', $slug)->exists()) {
            return response()->json(['error' => 'Kategori dengan nama ini sudah ada.'], 409);
        }

        $category = Category::create([
            'name' => $request->name,
            'slug' => $slug,
        ]);

        return response()->json(['category' => $category], 201);
    }

    /**
     * PUT /api/admin/categories/{id}
     * Admin: update a category.
     */
    public function update(Request $request, string $id): JsonResponse
    {
        $category = Category::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:100',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $category->update([
            'name' => $request->name,
            'slug' => Str::slug($request->name),
        ]);

        return response()->json(['category' => $category]);
    }

    /**
     * DELETE /api/admin/categories/{id}
     * Admin: delete a category.
     */
    public function destroy(string $id): JsonResponse
    {
        $category = Category::findOrFail($id);
        $category->delete();
        return response()->json(['message' => 'Kategori berhasil dihapus.']);
    }
}
