import { supabase } from './supabase'
import { getApiBaseUrl } from './runtime'

const API_URL = getApiBaseUrl()

async function getToken(): Promise<string | null> {
  const result: { data: { session: { access_token?: string } | null } } = await supabase.auth.getSession()
  return result.data.session?.access_token ?? null
}

async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = await getToken()
  const isFormData = options.body instanceof FormData

  const headers: HeadersInit = {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  }

  if (!isFormData) {
    (headers as any)['Content-Type'] = 'application/json'
  }

  const res = await fetch(`${API_URL}${path}`, { cache: 'no-store', ...options, headers })

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error('Unauthorized')
    }
    // Try to parse JSON body; if that fails, capture raw text for debugging
    let parsed: any = null
    let rawText = ''
    try {
      rawText = await res.text()
      try {
        parsed = rawText ? JSON.parse(rawText) : { error: res.statusText }
      } catch (e) {
        parsed = { error: rawText || res.statusText }
      }
    } catch (e) {
      parsed = { error: res.statusText }
    }

    const err = parsed || { error: res.statusText }

    let errorMessage = err.error || err.message || 'API Error'
    if (err.errors && typeof err.errors === 'object') {
      const firstError = Object.values(err.errors)[0]
      if (Array.isArray(firstError)) {
        errorMessage = String(firstError[0])
      }
    }

    // Collect headers for debugging (serializable)
    const headers: Record<string, string> = {}
    try {
      for (const [k, v] of Array.from(res.headers.entries())) {
        headers[k] = v
      }
    } catch (e) {
      // ignore header collection errors
    }

    console.error('[AgriDirect][api]', {
      endpoint: `${API_URL}${path}`,
      status: res.status,
      statusText: res.statusText,
      headers,
      error: err,
      rawText,
    })

    throw Object.assign(new Error(errorMessage), {
      status: res.status,
      data: err,
      rawText,
      headers,
      endpoint: `${API_URL}${path}`,
    })
  }

  return res.json()
}

// ── Auth ────────────────────────────────────────────────────────────────────
export const api = {
  auth: {
    register: (body: {
      id: string
      email: string
      full_name: string
      role: 'supplier' | 'customer'
      sub_role?: 'individu' | 'umkm'
      phone?: string
    }) => apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(body) }),

    me: () => apiFetch<{ profile: Profile }>('/auth/me'),

    updateProfile: (data: { full_name?: string; phone?: string; avatar_url?: string | null }) =>
      apiFetch<{ profile: Profile }>('/auth/me', {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
  },

  // ── Products ──────────────────────────────────────────────────────────────
  products: {
    list: (params: Record<string, string | number>) =>
      apiFetch<PaginatedResponse<Product>>('/products?' + new URLSearchParams(params as Record<string, string>).toString()),

    get: (id: string) =>
      apiFetch<{ product: Product & { store: Store } }>(`/products/${id}`),

    supplierList: () =>
      apiFetch<{ products: Product[] }>('/supplier/products'),

    create: (data: Partial<Product>) =>
      apiFetch<{ product: Product }>('/supplier/products', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    update: (id: string, data: Partial<Product>) =>
      apiFetch<{ product: Product }>(`/supplier/products/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),

    delete: (id: string) =>
      apiFetch(`/supplier/products/${id}`, { method: 'DELETE' }),
  },

  // ── Stores ────────────────────────────────────────────────────────────────
  stores: {
    my: () => apiFetch<{ store: Store | null }>('/supplier/store'),

    create: (data: Partial<Store>) =>
      apiFetch<{ store: Store }>('/stores', { method: 'POST', body: JSON.stringify(data) }),

    update: (id: string, data: Partial<Store>) =>
      apiFetch<{ store: Store }>(`/stores/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

    get: (id: string) =>
      apiFetch<{ store: Store }>(`/stores/${id}`),

    products: (id: string) =>
      apiFetch<{ store: Store; products: Product[] }>(`/stores/${id}/products`),
  },

  // ── Orders ────────────────────────────────────────────────────────────────
  orders: {
    create: (data: CreateOrderPayload) =>
      apiFetch<{ order: Order }>('/orders', { method: 'POST', body: JSON.stringify(data) }),

    list: (source?: 'catalog' | 'bidding') =>
      apiFetch<PaginatedResponse<Order>>('/orders' + (source ? `?source=${source}` : '')),

    supplierList: (status?: string) =>
      apiFetch<PaginatedResponse<Order>>('/supplier/orders' + (status ? `?status=${status}` : '')),

    cancel: (id: string) =>
      apiFetch<{ order: Order }>(`/orders/${id}/cancel`, { method: 'PUT' }),

    ship: (id: string) =>
      apiFetch(`/supplier/orders/${id}/ship`, { method: 'PUT' }),

    scanBarcode: (barcode: string) =>
      apiFetch('/orders/scan-barcode', { method: 'POST', body: JSON.stringify({ barcode }) }),

    get: (id: string) =>
      apiFetch<{ order: Order }>(`/orders/${id}`),

    // Xendit payment flow
    releaseFunds: (id: string) =>
      apiFetch<{ message: string; order: Order }>(`/orders/${id}/release-funds`, { method: 'POST' }),

    complaint: (id: string, data: ComplaintPayload) =>
      apiFetch<{ message: string; order: Order }>(`/orders/${id}/complaint`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  },

  // ── Bidding ───────────────────────────────────────────────────────────────
  bidding: {
    createRequest: (data: CreateRFQPayload) =>
      apiFetch<{ request: RFQ }>('/requests', { method: 'POST', body: JSON.stringify(data) }),

    myRequests: () =>
      apiFetch<PaginatedResponse<RFQ>>('/requests'),

    supplierBoard: (params?: Record<string, string>) =>
      apiFetch<PaginatedResponse<RFQBoardItem>>(
        '/supplier/requests' + (params ? '?' + new URLSearchParams(params).toString() : '')
      ),

    submitBid: (data: { request_id: string; bid_price: number; notes?: string }) =>
      apiFetch<{ bid: Bid }>('/bids', { method: 'POST', body: JSON.stringify(data) }),

    listBids: (requestId: string) =>
      apiFetch<{ request: RFQ; bids: BidComparison[] }>(`/requests/${requestId}/bids`),

    acceptBid: (requestId: string, data: { bid_id: string; delivery_address: string }) =>
      apiFetch<{ order: Order }>(`/requests/${requestId}/accept-bid`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
  },

  // ── Notifications ─────────────────────────────────────────────────────────
  notifications: {
    list: () =>
      apiFetch<{ notifications: AppNotification[]; unread_count: number }>('/notifications'),

    markRead: (id: string) =>
      apiFetch(`/notifications/${id}/read`, { method: 'PUT' }),

    markAllRead: () =>
      apiFetch('/notifications/read-all', { method: 'PUT' }),
  },

  // ── Admin ─────────────────────────────────────────────────────────────────
  admin: {
    dashboard: () => apiFetch<AdminDashboard>('/admin/dashboard'),
    pendingStores: () => apiFetch<PaginatedResponse<Store>>('/admin/stores/pending'),
    verifyStore: (id: string) => apiFetch(`/admin/stores/${id}/verify`, { method: 'PUT' }),
    rejectStore: (id: string, reason: string) =>
      apiFetch(`/admin/stores/${id}/reject`, { method: 'PUT', body: JSON.stringify({ reason }) }),
    users: (params?: { search?: string; role?: string }) =>
      apiFetch<PaginatedResponse<Profile>>('/admin/users?' + new URLSearchParams(params as Record<string, string> || {}).toString()),
    banUser: (id: string) => apiFetch(`/admin/users/${id}/ban`, { method: 'POST' }),
    unbanUser: (id: string) => apiFetch(`/admin/users/${id}/unban`, { method: 'POST' }),
    resetPassword: (id: string) => apiFetch(`/admin/users/${id}/reset-password`, { method: 'POST' }),
    b2bRegister: (data: B2BRegisterPayload) =>
      apiFetch('/admin/b2b-register', { method: 'POST', body: JSON.stringify(data) }),
    ledger: (granularity: 'monthly' | 'weekly' | 'daily' = 'monthly') =>
      apiFetch<LedgerResponse>(`/admin/ledger?granularity=${granularity}`),
    finance: () => apiFetch<AdminFinanceResponse>('/admin/finance'),
    withdraw: (payload: { amount: number; bank_code: string; account_number: string; account_owner: string }) =>
      apiFetch('/admin/withdraw', { method: 'POST', body: JSON.stringify(payload) }),
    createCategory: (name: string) => apiFetch('/admin/categories', { method: 'POST', body: JSON.stringify({ name }) }),
    updateCategory: (id: string, name: string) => apiFetch(`/admin/categories/${id}`, { method: 'PUT', body: JSON.stringify({ name }) }),
    deleteCategory: (id: string) => apiFetch(`/admin/categories/${id}`, { method: 'DELETE' }),
    createUnit: (data: { name: string; symbol: string }) => apiFetch('/admin/units', { method: 'POST', body: JSON.stringify(data) }),
    updateUnit: (id: string, data: { name: string; symbol: string }) => apiFetch(`/admin/units/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteUnit: (id: string) => apiFetch(`/admin/units/${id}`, { method: 'DELETE' }),
  },

  categories: {
    list: () => apiFetch<{ categories: Category[] }>('/categories'),
  },

  units: {
    list: () => apiFetch<{ units: Unit[] }>('/units'),
  },

  supplier: {
    salesSummary: (months = 12) => apiFetch<SalesSummaryResponse>(`/supplier/sales-summary?months=${months}`),
    salesRecap: (params?: Record<string, string>) =>
      apiFetch<SalesRecapResponse>('/supplier/sales-recap' + (params ? '?' + new URLSearchParams(params).toString() : '')),
    balance: () => apiFetch<BalanceResponse>('/supplier/balance'),
    withdraw: (amount: number) =>
      apiFetch<{ message: string; active_balance: number }>('/supplier/withdraw', { method: 'POST', body: JSON.stringify({ amount }) }),
  },

  // Admin dispute management
  disputes: {
    list: () => apiFetch<PaginatedResponse<Refund>>('/admin/disputes'),
    resolve: (id: string, action: 'approve' | 'reject', reason?: string) => 
      apiFetch<{ message: string }>(`/admin/disputes/${id}/resolve`, {
        method: 'PUT',
        body: JSON.stringify({ action, reason }),
      }),
    approve: (orderId: string) =>
      apiFetch<{ message: string; order: Order }>(`/admin/orders/${orderId}/refund`, { method: 'POST' }),
  },
}


export interface Profile {
  id: string
  email: string
  full_name: string
  role: 'supplier' | 'customer' | 'admin'
  avatar_url?: string
  phone?: string
  store?: Store
  banned_at?: string | null
  created_at?: string
}

export interface Store {
  id: string
  owner_id: string
  owner?: Profile
  store_name: string
  description?: string
  address: string
  location_lat?: number
  location_long?: number
  verified: boolean
  proof_of_land_image?: string
  bank_name?: string
  account_number?: string
  account_owner?: string
  xendit_sub_account_id?: string | null
  delivery_fee_per_km?: number
  delivery_time_slots?: string[]
  created_at?: string
}

export interface Product {
  id: string
  store_id: string
  name: string
  category: string
  price: number
  stock: number
  unit: string
  description?: string
  image_url?: string
  is_active: boolean
  store_name?: string
  store?: Store
  distance_km?: number
}

export interface Order {
  id: string
  customer_id: string
  store_id: string
  source: 'catalog' | 'bidding'
  is_from_auction?: boolean
  bid_id?: string | null
  payment_method: 'va' | 'qris' | 'cod'
  payment_status: 'unpaid' | 'menunggu_dp' | 'dp_dibayar' | 'menunggu_pelunasan' | 'paid'
  xendit_payment_channel?: string | null
  delivery_barcode: string
  status: 'pending' | 'processing' | 'shipped' | 'completed' | 'cancelled' | 'komplain' | 'refunded'
  total_price: number
  delivery_distance_km?: number
  delivery_fee: number
  admin_fee?: number
  service_fee?: number
  payment_url?: string | null
  xendit_invoice_id?: string | null
  xendit_dp_invoice_id?: string | null
  xendit_dp_invoice_url?: string | null
  xendit_pelunasan_invoice_id?: string | null
  xendit_pelunasan_invoice_url?: string | null
  delivery_address?: string
  delivery_time?: string | null
  items?: OrderItem[]
  store?: Store
  customer?: Profile
  refund?: Refund
  bid?: Bid
  created_at?: string
  payment_receipt_url?: string
}

export interface OrderItem {
  id: string
  product_name: string
  quantity: number
  unit: string
  unit_price: number
  product?: Product
}

export interface RFQ {
  id: string
  customer_id: string
  item_name: string
  category: string
  volume: number
  budget_limit: number
  deadline: string
  notes?: string
  status: 'open' | 'closed'
  location_lat?: number
  location_long?: number
  bids_count?: number
  bids?: Bid[]
}

export interface RFQBoardItem extends RFQ {
  customer_name: string
  distance_km: number
  my_bid_id?: string
  my_bid_price?: number
  my_bid_status?: string
}

export interface Bid {
  id: string
  request_id: string
  store_id: string
  bid_price: number
  notes?: string
  status: 'pending' | 'accepted' | 'rejected'
  payment_status?: string
  store?: Store
  request?: RFQ
  is_delivered?: boolean
  final_receipt_url?: string | null
}

export interface BidComparison {
  id: string
  store_name: string
  bid_price: number
  total_cost: number
  distance_km?: number
  notes?: string
  store_id: string
  bank_name?: string | null
  account_number?: string | null
  account_owner?: string | null
  payment_status?: string | null
  delivery_fee_per_km?: number | null
}

export interface AppNotification {
  id: string
  user_id: string
  type: string
  message: string
  related_id?: string
  is_read: boolean
  created_at: string
}

export interface AdminDashboard {
  total_suppliers: number
  verified_suppliers: number
  pending_verification: number
  total_customers: number
  orders_by_status: Record<string, number>
  rfqs_open: number
  rfqs_closed: number
}

export interface PaginatedResponse<T> {
  data: T[]
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface CreateOrderPayload {
  store_id: string
  payment_method: 'va' | 'qris' | 'cod'
  delivery_address: string
  delivery_time?: string | null
  consumer_lat?: number
  consumer_lng?: number
  items: { product_id: string; quantity: number }[]
}

export interface CreateRFQPayload {
  item_name: string
  category: string
  volume: number
  budget_limit: number
  deadline: string
  notes?: string
  location_lat?: number
  location_lng?: number
}

export interface Category {
  id: string
  name: string
  slug: string
}

export interface Unit {
  id: string
  name: string
  symbol: string
}

export interface B2BRegisterPayload {
  full_name: string
  business_name: string
  email: string
  role: 'supplier' | 'customer'
  phone?: string
  business_address?: string
}

export interface LedgerRow {
  period: string
  total_orders: number
  total_revenue: number
  platform_revenue: number
}

export interface LedgerResponse {
  granularity: string
  summary: { total_orders: number; total_revenue: number; platform_revenue: number }
  rows: LedgerRow[]
}

export interface SalesMonth {
  month: string
  order_count: number
  revenue: number
}

export interface SalesSummaryResponse {
  months: SalesMonth[]
  total_revenue: number
  total_orders: number
  active_orders?: number
  total_products?: number
}

export interface SalesRecapResponse {
  summary: {
    total_revenue: number
    total_delivery_fee: number
    total_orders: number
    start_date: string
    end_date: string
  }
  orders: Order[]
}

export interface Refund {
  id: string
  order_id: string
  reason: string
  evidence_url?: string | null
  bank_code: string
  account_number: string
  account_name?: string | null
  amount: number
  status: 'pending' | 'approved' | 'failed'
  failure_reason?: string | null
  order?: Order
  created_at?: string
}

export interface StorePenalty {
  id: string
  store_id: string
  order_id?: string | null
  penalty_amount: number
  reason: string
  order?: Order
  created_at?: string
}

export interface BalanceResponse {
  escrow_balance: number
  active_balance: number
  penalties: StorePenalty[]
}

export interface ComplaintPayload {
  reason: string
  bank_code: string
  account_number: string
  account_name?: string
  evidence_url?: string
}

export interface AdminFinanceResponse {
  xendit_balance: number
}
