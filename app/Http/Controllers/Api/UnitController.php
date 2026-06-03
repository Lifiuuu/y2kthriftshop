<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Unit;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;

class UnitController extends Controller
{
    /**
     * GET /api/units
     * Public listing of all product units.
     */
    public function index(): JsonResponse
    {
        $units = Unit::orderBy('name')->get();
        return response()->json(['units' => $units]);
    }

    /**
     * POST /api/admin/units
     * Admin: create a new unit.
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name'   => 'required|string|max:100',
            'symbol' => 'required|string|max:20|unique:units,symbol',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $unit = Unit::create([
            'name'   => $request->name,
            'symbol' => $request->symbol,
        ]);

        return response()->json(['unit' => $unit], 201);
    }

    /**
     * PUT /api/admin/units/{id}
     * Admin: update a unit.
     */
    public function update(Request $request, string $id): JsonResponse
    {
        $unit = Unit::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'name'   => 'required|string|max:100',
            'symbol' => 'required|string|max:20|unique:units,symbol,' . $id,
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $unit->update([
            'name'   => $request->name,
            'symbol' => $request->symbol,
        ]);

        return response()->json(['unit' => $unit]);
    }

    /**
     * DELETE /api/admin/units/{id}
     * Admin: delete a unit.
     */
    public function destroy(string $id): JsonResponse
    {
        $unit = Unit::findOrFail($id);
        $unit->delete();
        return response()->json(['message' => 'Satuan berhasil dihapus.']);
    }
}
