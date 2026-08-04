import { getConnectivity } from "@/shared/offline/connectivity"
import { offlineManager } from "@/shared/offline"
import { createBrowserSupabase } from "@/shared/lib/supabase-browser"
import { getDatabase } from "@/shared/lib/database"
import { sanitizeSearch } from "@/shared/utils/sanitize-search"
import type { DashboardFilters, DashboardRpcResult } from "../types"
import type {
  InventoryInput,
  ProductStatusInput,
  TxnInput,
} from "../utils/aggregate"

export interface DashboardRpcParams {
  p_status?: string
  p_category_id?: string | null
  p_supplier_id?: string | null
  p_product_id?: string | null
  p_search?: string | null
  p_from?: string | null
  p_to?: string | null
  p_today_from?: string | null
  p_today_to?: string | null
  p_recent_limit?: number
}

export interface RecentStockInRow {
  id: string
  product_name: string
  product_sku: string
  quantity: number
  unit_cost: number
  reference: string | null
  created_at: string
}

export interface RecentStockOutRow {
  id: string
  product_name: string
  product_sku: string
  quantity: number
  selling_price: number
  customer_name: string | null
  created_at: string
}

export interface RecentEntityRow {
  id: string
  name: string
  created_at: string
}

export interface ProductOption {
  id: string
  name: string
  sku: string
}

async function resolveProductIds(
  supabase: ReturnType<typeof createBrowserSupabase>,
  search: string,
): Promise<string[]> {
  const { data, error } = await supabase
    .from("products")
    .select("id")
    .or(`name.ilike.%${sanitizeSearch(search)}%,sku.ilike.%${sanitizeSearch(search)}%`)
  if (error) throw error
  return (data ?? []).map((p) => p.id as string)
}

export const dashboardRepo = {
  async getDashboardSummary(
    storeId: string,
    params: DashboardRpcParams,
  ): Promise<DashboardRpcResult> {
    const connectivity = getConnectivity()
    if (connectivity.isOnline) {
      const supabase = createBrowserSupabase()
      const { data, error } = await supabase.rpc("get_dashboard_summary", {
        p_store_id: storeId,
        ...params,
      })
      if (error) throw error
      // Cache result
      const db = getDatabase()
      await db.dashboard_cache.put({
        key: `summary-${storeId}`,
        data,
        cachedAt: new Date().toISOString(),
      })
      return data as DashboardRpcResult
    }
    // Offline: serve from cache
    const db = getDatabase()
    const cached = await db.dashboard_cache.get(`summary-${storeId}`)
    if (cached?.data) return cached.data as DashboardRpcResult
    throw new Error("Dashboard data not available offline")
  },

  async countProducts(
    storeId: string,
    filters: DashboardFilters,
  ): Promise<number> {
    const connectivity = getConnectivity()
    if (connectivity.isOnline) {
      const supabase = createBrowserSupabase()
      let query = supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("store_id", storeId)
      if (filters.status && filters.status !== "all") query = query.eq("status", filters.status)
      if (filters.category_id) query = query.eq("category_id", filters.category_id)
      if (filters.supplier_id) query = query.eq("supplier_id", filters.supplier_id)
      if (filters.search) query = query.or(`name.ilike.%${filters.search}%,sku.ilike.%${filters.search}%`)
      const { count, error } = await query
      if (error) throw error
      return count ?? 0
    }
    const db = getDatabase()
    let rows = await db.products.where("store_id").equals(storeId).toArray()
    if (filters.status && filters.status !== "all") rows = rows.filter((p) => p.status === filters.status)
    if (filters.category_id) rows = rows.filter((p) => p.category_id === filters.category_id)
    if (filters.supplier_id) rows = rows.filter((p) => p.supplier_id === filters.supplier_id)
    return rows.length
  },

  async countCategories(storeId: string): Promise<number> {
    const connectivity = getConnectivity()
    if (connectivity.isOnline) {
      const supabase = createBrowserSupabase()
      const { count, error } = await supabase
        .from("categories")
        .select("id", { count: "exact", head: true })
        .eq("store_id", storeId)
        .eq("status", "active")
      if (error) throw error
      return count ?? 0
    }
    const db = getDatabase()
    const rows = await db.categories.where("store_id").equals(storeId).toArray()
    return rows.filter((c) => c.status === "active").length
  },

  async countSuppliers(storeId: string): Promise<number> {
    const connectivity = getConnectivity()
    if (connectivity.isOnline) {
      const supabase = createBrowserSupabase()
      const { count, error } = await supabase
        .from("suppliers")
        .select("id", { count: "exact", head: true })
        .eq("store_id", storeId)
        .eq("status", "active")
      if (error) throw error
      return count ?? 0
    }
    const db = getDatabase()
    const rows = await db.suppliers.where("store_id").equals(storeId).toArray()
    return rows.filter((s) => s.status === "active").length
  },

  async getInventoryRows(
    storeId: string,
    filters: DashboardFilters,
  ): Promise<InventoryInput[]> {
    const connectivity = getConnectivity()
    if (connectivity.isOnline) {
      const supabase = createBrowserSupabase()
      let query = supabase
        .from("inventory")
        .select(
          `quantity, products!inner(id, name, sku, min_stock, purchase_price, selling_price, status, unit, categories!inner(name), suppliers!inner(name))`,
        )
      if (filters.status && filters.status !== "all") query = query.eq("products.status", filters.status)
      if (filters.category_id) query = query.eq("products.category_id", filters.category_id)
      if (filters.supplier_id) query = query.eq("products.supplier_id", filters.supplier_id)
      if (filters.product_id) query = query.eq("product_id", filters.product_id)
      if (filters.search) {
        const ids = await resolveProductIds(supabase, filters.search)
        if (ids.length === 0) return []
        query = query.in("product_id", ids)
      }
      const { data, error } = await query
      if (error) throw error
      return ((data ?? []) as unknown[]).map((row) => {
        const r = row as {
          quantity: number
          products: {
            id: string; name: string; sku: string; min_stock: number
            purchase_price: number | null; selling_price: number | null
            status: string; unit: string | null
            categories?: { name: string } | null
            suppliers?: { name: string } | null
          }
        }
        return {
          product_id: r.products.id,
          name: r.products.name,
          sku: r.products.sku,
          quantity: r.quantity,
          min_stock: r.products.min_stock,
          purchase_price: r.products.purchase_price,
          selling_price: r.products.selling_price,
          status: r.products.status,
          unit: r.products.unit,
          category_name: r.products.categories?.name ?? null,
          supplier_name: r.products.suppliers?.name ?? null,
        }
      })
    }
    const db = getDatabase()
    const invRows = await db.inventory.toArray()
    const products = await db.products.where("store_id").equals(storeId).toArray()
    const productMap = new Map(products.map((p) => [p.id, p]))
    return invRows
      .map((inv) => {
        const p = productMap.get(inv.product_id)
        if (!p) return null
        return {
          product_id: p.id,
          name: p.name,
          sku: p.sku,
          quantity: inv.quantity,
          min_stock: p.min_stock,
          purchase_price: p.purchase_price,
          selling_price: p.selling_price,
          status: p.status,
          unit: p.unit,
          category_name: null,
          supplier_name: null,
        }
      })
      .filter(Boolean) as InventoryInput[]
  },

  async getTodayTransactions(
    storeId: string,
    todayStart: string,
    todayEnd: string,
  ): Promise<TxnInput[]> {
    const connectivity = getConnectivity()
    if (connectivity.isOnline) {
      const supabase = createBrowserSupabase()
      const { data, error } = await supabase
        .from("inventory_transactions")
        .select("type, quantity, created_at")
        .eq("store_id", storeId)
        .gte("created_at", todayStart)
        .lte("created_at", todayEnd)
      if (error) throw error
      return ((data ?? []) as unknown[]).map((row) => ({
        type: (row as { type: string }).type,
        quantity: (row as { quantity: number }).quantity,
        created_at: (row as { created_at: string }).created_at,
      }))
    }
    const db = getDatabase()
    const rows = await db.transactions
      .where("store_id")
      .equals(storeId)
      .and((t) => t.created_at >= todayStart && t.created_at <= todayEnd)
      .toArray()
    return rows.map((t) => ({ type: t.type, quantity: t.quantity, created_at: t.created_at }))
  },

  async getTransactionsByDate(
    storeId: string,
    dateFrom: string,
    dateTo: string,
    filters: DashboardFilters,
  ): Promise<TxnInput[]> {
    const connectivity = getConnectivity()
    if (connectivity.isOnline) {
      const supabase = createBrowserSupabase()
      let query = supabase
        .from("inventory_transactions")
        .select("type, quantity, created_at, product_name, product_sku, products(id, category_id, supplier_id)")
        .eq("store_id", storeId)
        .gte("created_at", dateFrom)
        .lte("created_at", dateTo)
      if (filters.product_id) query = query.eq("product_id", filters.product_id)
      if (filters.search) query = query.or(`product_name.ilike.%${filters.search}%,product_sku.ilike.%${filters.search}%`)
      const { data, error } = await query
      if (error) throw error
      return ((data ?? []) as unknown[]).map((row) => ({
        type: (row as { type: string }).type,
        quantity: (row as { quantity: number }).quantity,
        created_at: (row as { created_at: string }).created_at,
      }))
    }
    const db = getDatabase()
    const rows = await db.transactions
      .where("store_id")
      .equals(storeId)
      .and((t) => t.created_at >= dateFrom && t.created_at <= dateTo)
      .toArray()
    return rows.map((t) => ({ type: t.type, quantity: t.quantity, created_at: t.created_at }))
  },

  async getRecentStockIn(storeId: string, limit = 5): Promise<RecentStockInRow[]> {
    const connectivity = getConnectivity()
    if (connectivity.isOnline) {
      const supabase = createBrowserSupabase()
      const { data, error } = await supabase
        .from("inventory_transactions")
        .select("id, product_name, product_sku, quantity, unit_cost, reference, created_at")
        .eq("store_id", storeId)
        .eq("type", "STOCK_IN")
        .order("created_at", { ascending: false })
        .limit(limit)
      if (error) throw error
      return (data ?? []) as unknown as RecentStockInRow[]
    }
    const db = getDatabase()
    const rows = await db.transactions
      .where("store_id")
      .equals(storeId)
      .and((t) => t.type === "STOCK_IN")
      .toArray()
    rows.sort((a, b) => b.created_at.localeCompare(a.created_at))
    return rows.slice(0, limit).map((t) => ({
      id: t.id,
      product_name: t.product_name ?? "",
      product_sku: t.product_sku ?? "",
      quantity: t.quantity,
      unit_cost: t.unit_cost,
      reference: t.reference,
      created_at: t.created_at,
    }))
  },

  async getRecentStockOut(storeId: string, limit = 5): Promise<RecentStockOutRow[]> {
    const connectivity = getConnectivity()
    if (connectivity.isOnline) {
      const supabase = createBrowserSupabase()
      const { data, error } = await supabase
        .from("inventory_transactions")
        .select("id, product_name, product_sku, quantity, selling_price, customer_name, created_at")
        .eq("store_id", storeId)
        .eq("type", "STOCK_OUT")
        .order("created_at", { ascending: false })
        .limit(limit)
      if (error) throw error
      return (data ?? []) as unknown as RecentStockOutRow[]
    }
    const db = getDatabase()
    const rows = await db.transactions
      .where("store_id")
      .equals(storeId)
      .and((t) => t.type === "STOCK_OUT")
      .toArray()
    rows.sort((a, b) => b.created_at.localeCompare(a.created_at))
    return rows.slice(0, limit).map((t) => ({
      id: t.id,
      product_name: t.product_name ?? "",
      product_sku: t.product_sku ?? "",
      quantity: t.quantity,
      selling_price: t.selling_price,
      customer_name: t.customer_name,
      created_at: t.created_at,
    }))
  },

  async getRecentProducts(storeId: string, limit = 5): Promise<RecentEntityRow[]> {
    const connectivity = getConnectivity()
    if (connectivity.isOnline) {
      const supabase = createBrowserSupabase()
      const { data, error } = await supabase
        .from("products")
        .select("id, name, created_at")
        .eq("store_id", storeId)
        .order("created_at", { ascending: false })
        .limit(limit)
      if (error) throw error
      return (data ?? []) as unknown as RecentEntityRow[]
    }
    const db = getDatabase()
    const rows = await db.products.where("store_id").equals(storeId).toArray()
    rows.sort((a, b) => b.created_at.localeCompare(a.created_at))
    return rows.slice(0, limit).map((p) => ({ id: p.id, name: p.name, created_at: p.created_at }))
  },

  async getRecentSuppliers(storeId: string, limit = 5): Promise<RecentEntityRow[]> {
    const connectivity = getConnectivity()
    if (connectivity.isOnline) {
      const supabase = createBrowserSupabase()
      const { data, error } = await supabase
        .from("suppliers")
        .select("id, name, created_at")
        .eq("store_id", storeId)
        .order("created_at", { ascending: false })
        .limit(limit)
      if (error) throw error
      return (data ?? []) as unknown as RecentEntityRow[]
    }
    const db = getDatabase()
    const rows = await db.suppliers.where("store_id").equals(storeId).toArray()
    rows.sort((a, b) => b.created_at.localeCompare(a.created_at))
    return rows.slice(0, limit).map((s) => ({ id: s.id, name: s.name, created_at: s.created_at }))
  },

  async getRecentCategories(storeId: string, limit = 5): Promise<RecentEntityRow[]> {
    const connectivity = getConnectivity()
    if (connectivity.isOnline) {
      const supabase = createBrowserSupabase()
      const { data, error } = await supabase
        .from("categories")
        .select("id, name, created_at")
        .eq("store_id", storeId)
        .order("created_at", { ascending: false })
        .limit(limit)
      if (error) throw error
      return (data ?? []) as unknown as RecentEntityRow[]
    }
    const db = getDatabase()
    const rows = await db.categories.where("store_id").equals(storeId).toArray()
    rows.sort((a, b) => b.created_at.localeCompare(a.created_at))
    return rows.slice(0, limit).map((c) => ({ id: c.id, name: c.name, created_at: c.created_at }))
  },

  async getProductStatuses(storeId: string): Promise<ProductStatusInput[]> {
    const connectivity = getConnectivity()
    if (connectivity.isOnline) {
      const supabase = createBrowserSupabase()
      const { data, error } = await supabase
        .from("products")
        .select("status")
        .eq("store_id", storeId)
      if (error) throw error
      return (data ?? []) as unknown as ProductStatusInput[]
    }
    const db = getDatabase()
    const rows = await db.products.where("store_id").equals(storeId).toArray()
    return rows.map((p) => ({ status: p.status }))
  },

  async getProductOptions(storeId: string): Promise<ProductOption[]> {
    return offlineManager.getDashboardProductOptions(storeId)
  },
}
