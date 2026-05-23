import { supabase } from '@/lib/supabase'
import type { Product, Store } from '@/lib/api'

// ── Geospatial Types ──────────────────────────────────────────────────────────

/**
 * A product returned by the `get_nearby_products` Supabase RPC.
 * Extends the base Product type with a guaranteed `distance_km` field.
 */
export interface NearbyProduct extends Omit<Product, 'distance_km'> {
  distance_km: number
}

/**
 * A store returned by the `get_nearby_stores` Supabase RPC.
 * Extends the base Store type with a guaranteed `distance_km` field.
 */
export interface NearbyStore extends Store {
  distance_km: number
}

// ── Geospatial API Functions ──────────────────────────────────────────────────

/**
 * Mengambil Produk Terdekat berdasarkan slider radius komersial.
 *
 * Calls the `get_nearby_products` Supabase RPC which uses Haversine distance
 * to find products within `maxRadius` km of the given coordinates.
 *
 * @param lat             - User's latitude
 * @param lng             - User's longitude
 * @param maxRadius       - Maximum search radius in kilometres
 * @param selectedCategory - Optional category filter; omit or pass undefined for all categories
 * @returns Array of nearby products sorted by distance, or [] on error
 */
export const fetchLocalProducts = async (
  lat: number,
  lng: number,
  maxRadius: number,
  selectedCategory?: string
): Promise<NearbyProduct[]> => {
  const { data, error } = await supabase.rpc('get_nearby_products', {
    user_lat: lat,
    user_lng: lng,
    radius_km: maxRadius,
    filter_category: selectedCategory || null,
  })

  if (error) {
    console.error('Gagal memuat produk terdekat:', error.message)
    return []
  }

  return (data as NearbyProduct[]) ?? []
}

/**
 * Mengambil Papan Request Lelang (RFQ) / Toko Terdekat untuk Sisi Petani.
 *
 * Calls the `get_nearby_stores` Supabase RPC to find stores/buyers within
 * a farmer's delivery capability radius.
 *
 * @param farmerLat             - Farmer's latitude
 * @param farmerLng             - Farmer's longitude
 * @param deliveryCapabilityKm  - Maximum delivery distance the farmer can serve (km)
 * @returns Array of nearby stores sorted by distance, or [] on error
 */
export const fetchNearbyRequestsForFarmer = async (
  farmerLat: number,
  farmerLng: number,
  deliveryCapabilityKm: number
): Promise<NearbyStore[]> => {
  const { data, error } = await supabase.rpc('get_nearby_stores', {
    user_lat: farmerLat,
    user_lng: farmerLng,
    radius_km: deliveryCapabilityKm,
  })

  if (error) {
    console.error('Gagal memuat data terdekat:', error.message)
    return []
  }

  return (data as NearbyStore[]) ?? []
}
