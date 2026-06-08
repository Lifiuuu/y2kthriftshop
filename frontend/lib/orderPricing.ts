/**
 * Order pricing helpers — mirrors backend OrderController + GeospatialService.
 */

export const SERVICE_FEE = 2000
export const ADMIN_FEE_ONLINE = 4000
export const MIN_DELIVERY_FEE = 5000
export const RATE_PER_KM = 2000
export const SUPPLIER_PLATFORM_FEE_RATE = 0.01

export type PaymentMethod = 'va' | 'qris' | 'cod'

export function haversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

/** Same as GeospatialService::deliveryFee */
export function deliveryFee(distanceKm: number, feePerKm: number | null): number {
  const rate = feePerKm !== null ? feePerKm : RATE_PER_KM
  if (feePerKm !== null) {
    return Math.max(Math.ceil(distanceKm) * rate, 0)
  }
  return Math.max(Math.ceil(distanceKm) * rate, MIN_DELIVERY_FEE)
}

export function getAdminFee(paymentMethod: PaymentMethod): number {
  return paymentMethod === 'cod' ? 0 : ADMIN_FEE_ONLINE
}

export function getServiceFee(): number {
  return SERVICE_FEE
}

export function computeGrandTotal(
  subtotal: number,
  deliveryFeeAmount: number,
  paymentMethod: PaymentMethod,
): number {
  return subtotal + deliveryFeeAmount + getServiceFee() + getAdminFee(paymentMethod)
}

interface StoreLocation {
  location_lat?: number | string | null
  location_long?: number | string | null
  delivery_fee_per_km?: number | null
}

/**
 * Delivery fee for one store — mirrors OrderController::store.
 * When coords are missing: 0 if store sets per-km fee, else MIN_DELIVERY_FEE.
 */
export function getStoreDeliveryFee(
  store: StoreLocation | null | undefined,
  consumerLat?: number | null,
  consumerLng?: number | null,
): number {
  const hasCustomFee =
    store?.delivery_fee_per_km !== null && store?.delivery_fee_per_km !== undefined

  if (
    consumerLat == null ||
    consumerLng == null ||
    !store?.location_lat ||
    !store?.location_long
  ) {
    return hasCustomFee ? 0 : MIN_DELIVERY_FEE
  }

  const distanceKm = haversineDistance(
    consumerLat,
    consumerLng,
    Number(store.location_lat),
    Number(store.location_long),
  )
  const feePerKm = hasCustomFee ? Number(store.delivery_fee_per_km) : null
  return deliveryFee(distanceKm, feePerKm)
}

export interface OrderFeeFields {
  total_price: number
  delivery_fee?: number | null
  admin_fee?: number | null
  service_fee?: number | null
}

export function getProductSubtotal(order: OrderFeeFields): number {
  return (
    Number(order.total_price) -
    Number(order.delivery_fee || 0) -
    Number(order.admin_fee || 0) -
    Number(order.service_fee || 0)
  )
}

/** Gross supplier share before 1% platform cut (subtotal + delivery). */
export function getSupplierGrossIncome(order: OrderFeeFields): number {
  const subtotal = getProductSubtotal(order)
  return subtotal + Number(order.delivery_fee || 0)
}

/** Supplier platform fee (1% of product subtotal) — applied on order completion. */
export function getSupplierPlatformFee(order: OrderFeeFields): number {
  return getProductSubtotal(order) * SUPPLIER_PLATFORM_FEE_RATE
}

/** Net supplier income after customer fees and 1% platform cut. */
export function getSupplierNetIncome(order: OrderFeeFields): number {
  return getSupplierGrossIncome(order) - getSupplierPlatformFee(order)
}

const XENDIT_CHANNEL_LABELS: Record<string, string> = {
  QRIS: 'QRIS',
  BCA: 'Virtual Account BCA',
  BNI: 'Virtual Account BNI',
  BRI: 'Virtual Account BRI',
  MANDIRI: 'Virtual Account Mandiri',
  PERMATA: 'Virtual Account Permata',
  BSI: 'Virtual Account BSI',
  CIMB: 'Virtual Account CIMB',
  DANA: 'DANA (E-Wallet)',
  OVO: 'OVO (E-Wallet)',
  GOPAY: 'GoPay (E-Wallet)',
  SHOPEEPAY: 'ShopeePay (E-Wallet)',
  LINKAJA: 'LinkAja (E-Wallet)',
  ASTRAPAY: 'AstraPay (E-Wallet)',
}

/** Human-readable label for order payment method (incl. Xendit channel from webhook). */
export function formatPaymentMethod(
  method: string,
  channel?: string | null,
): string {
  if (method === 'cod') return 'Bayar di Tempat (COD)'

  if (channel) {
    const key = channel.toUpperCase()
    if (XENDIT_CHANNEL_LABELS[key]) return XENDIT_CHANNEL_LABELS[key]
    return channel
  }

  if (method === 'qris') return 'QRIS'
  if (method === 'va') return 'Virtual Account (Xendit)'
  return 'Pembayaran Online (Xendit)'
}
