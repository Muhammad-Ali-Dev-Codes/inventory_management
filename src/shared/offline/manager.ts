import { getDatabase, type ProductRecord, type CategoryRecord, type SupplierRecord, type InventoryRecord, type TransactionRecord } from "@/shared/lib/database"
import { getConnectivity } from "./connectivity"
import type { PendingOperation, EntityType, OperationType } from "./types"
import { createBrowserSupabase } from "@/shared/lib/supabase-browser"

function tempId(): string {
  return crypto.randomUUID()
}

function now(): string {
  return new Date().toISOString()
}

function matchesSearch(text: string | null | undefined, search: string): boolean {
  if (!search) return true
  if (!text) return false
  return text.toLowerCase().includes(search.toLowerCase())
}

function paginate<T>(data: T[], page: number, pageSize: number): { data: T[]; count: number } {
  const from = (page - 1) * pageSize
  const to = from + pageSize
  return { data: data.slice(from, to), count: data.length }
}

function isNetworkError(error: unknown): boolean {
  if (error instanceof TypeError) return true
  if (error instanceof Error) {
    const msg = error.message.toLowerCase()
    return (
      msg.includes("network") ||
      msg.includes("fetch") ||
      msg.includes("failed to fetch") ||
      msg.includes("load") ||
      msg.includes("econnrefused") ||
      msg.includes("timeout") ||
      msg.includes("interrupted")
    )
  }
  return false
}

async function tryOnline<T>(
  onlineFn: () => Promise<T>,
  offlineFn: () => Promise<T>,
): Promise<T> {
  const connectivity = getConnectivity()
  if (connectivity.isOnline) {
    try {
      return await onlineFn()
    } catch (error) {
      if (isNetworkError(error)) {
        return await offlineFn()
      }
      throw error
    }
  }
  return await offlineFn()
}

async function queueOperation(
  entity: EntityType,
  entityId: string,
  operationType: OperationType,
  payload: Record<string, unknown>,
): Promise<PendingOperation> {
  const db = getDatabase()
  const op: PendingOperation = {
    id: tempId(),
    entity,
    entityId,
    operationType,
    payload,
    status: "pending",
    createdAt: now(),
    retryCount: 0,
    lastAttemptAt: null,
    errorMessage: null,
  }
  await db.pending_operations.put(op)
  return op
}

export const offlineManager = {
  // ─── PRODUCTS ────────────────────────────────────────────

  async listProducts(
    storeId: string,
    filters: {
      search?: string
      status?: string
      category_id?: string
      supplier_id?: string
      sort_by?: string
      sort_order?: string
      page: number
      pageSize: number
    },
  ): Promise<{ data: ProductRecord[]; count: number }> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const {
          search,
          status,
          category_id,
          supplier_id,
          sort_by = "name",
          sort_order = "asc",
          page,
          pageSize,
        } = filters
        const from = (page - 1) * pageSize
        const to = from + pageSize - 1

        let query = supabase
          .from("products")
          .select("*, categories!inner(name), suppliers!inner(name)", { count: "exact" })
          .eq("store_id", storeId)

        if (search) {
          query = query.or(`name.ilike.%${search}%,sku.ilike.%${search}%,barcode.ilike.%${search}%`)
        }
        if (status && status !== "all") {
          query = query.eq("status", status)
        }
        if (category_id) {
          query = query.eq("category_id", category_id)
        }
        if (supplier_id) {
          query = query.eq("supplier_id", supplier_id)
        }

        const allowedSortFields: Record<string, string> = {
          name: "name",
          sku: "sku",
          selling_price: "selling_price",
          created_at: "created_at",
          updated_at: "updated_at",
        }
        const sortField = allowedSortFields[sort_by] ?? "name"
        query = query.order(sortField, { ascending: sort_order === "asc" }).range(from, to)

        const { data: raw, count, error } = await query
        if (error) throw error

        const db = getDatabase()
        const data = (raw ?? []).map((row: Record<string, unknown>) => {
          const r = row as Record<string, unknown> & {
            categories?: Record<string, unknown>
            suppliers?: Record<string, unknown>
          }
          const record: ProductRecord = {
            id: r.id as string,
            store_id: r.store_id as string,
            name: r.name as string,
            sku: r.sku as string,
            barcode: (r.barcode as string) ?? null,
            qr_code: (r.qr_code as string) ?? null,
            supplier_id: r.supplier_id as string,
            category_id: r.category_id as string,
            purchase_price: Number(r.purchase_price),
            selling_price: Number(r.selling_price),
            unit: r.unit as string,
            min_stock: Number(r.min_stock),
            description: (r.description as string) ?? null,
            image_url: (r.image_url as string) ?? null,
            status: r.status as "active" | "archived",
            created_at: r.created_at as string,
            updated_at: r.updated_at as string,
            category_name: (r.categories?.name as string) ?? undefined,
            supplier_name: (r.suppliers?.name as string) ?? undefined,
          }
          return record
        })

        // Cache in IndexedDB
        const storeProducts = data.filter((p) => p.store_id === storeId)
        await db.products.bulkPut(storeProducts)

        return { data, count: count ?? 0 }
      },
      async () => {
        // OFFLINE: read from IndexedDB
        const db = getDatabase()
        let rows = await db.products.where("store_id").equals(storeId).toArray()

        if (filters.search) {
          const s = filters.search.toLowerCase()
          rows = rows.filter(
            (p: ProductRecord) =>
              p.name.toLowerCase().includes(s) ||
              p.sku.toLowerCase().includes(s) ||
              (p.barcode && p.barcode.toLowerCase().includes(s)),
          )
        }
        if (filters.status && filters.status !== "all") {
          rows = rows.filter((p: ProductRecord) => p.status === filters.status)
        }
        if (filters.category_id) {
          rows = rows.filter((p: ProductRecord) => p.category_id === filters.category_id)
        }
        if (filters.supplier_id) {
          rows = rows.filter((p: ProductRecord) => p.supplier_id === filters.supplier_id)
        }

        const sortField = (filters.sort_by ?? "name") as keyof ProductRecord
        const asc = filters.sort_order !== "desc"
        rows.sort((a: ProductRecord, b: ProductRecord) => {
          const av = a[sortField] ?? ""
          const bv = b[sortField] ?? ""
          if (av < bv) return asc ? -1 : 1
          if (av > bv) return asc ? 1 : -1
          return 0
        })

        return paginate(rows, filters.page, filters.pageSize)
      },
    )
  },

  async getProduct(storeId: string, id: string): Promise<ProductRecord | null> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const { data, error } = await supabase
          .from("products")
          .select("*, categories!inner(name), suppliers!inner(name)")
          .eq("store_id", storeId)
          .eq("id", id)
          .maybeSingle()
        if (error) throw error
        if (!data) return null
        const r = data as Record<string, unknown> & {
          categories?: Record<string, unknown>
          suppliers?: Record<string, unknown>
        }
        const record: ProductRecord = {
          id: r.id as string,
          store_id: r.store_id as string,
          name: r.name as string,
          sku: r.sku as string,
          barcode: (r.barcode as string) ?? null,
          qr_code: (r.qr_code as string) ?? null,
          supplier_id: r.supplier_id as string,
          category_id: r.category_id as string,
          purchase_price: Number(r.purchase_price),
          selling_price: Number(r.selling_price),
          unit: r.unit as string,
          min_stock: Number(r.min_stock),
          description: (r.description as string) ?? null,
          image_url: (r.image_url as string) ?? null,
          status: r.status as "active" | "archived",
          created_at: r.created_at as string,
          updated_at: r.updated_at as string,
          category_name: (r.categories?.name as string) ?? undefined,
          supplier_name: (r.suppliers?.name as string) ?? undefined,
        }
        const db = getDatabase()
        await db.products.put(record)
        return record
      },
      async () => {
        const db = getDatabase()
        return (await db.products.get(id)) ?? null
      },
    )
  },

  async insertProduct(
    storeId: string,
    input: Record<string, unknown>,
  ): Promise<ProductRecord> {
    const timestamp = now()
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const { data, error } = await supabase
          .from("products")
          .insert({
            store_id: storeId,
            name: input.name,
            sku: input.sku,
            barcode: input.barcode ?? null,
            qr_code: input.qr_code ?? null,
            supplier_id: input.supplier_id,
            category_id: input.category_id,
            purchase_price: input.purchase_price,
            selling_price: input.selling_price,
            unit: input.unit,
            min_stock: input.min_stock ?? 5,
            description: input.description ?? null,
            image_url: input.image_url ?? null,
          })
          .select("*")
          .single()
        if (error) throw error
        const record: ProductRecord = {
          ...(data as unknown as ProductRecord),
          category_name: undefined,
          supplier_name: undefined,
        }
        const db = getDatabase()
        await db.products.put(record)
        return record
      },
      async () => {
        // OFFLINE: optimistic insert
        const id = tempId()
        const record: ProductRecord = {
          id,
          store_id: storeId,
          name: input.name as string,
          sku: input.sku as string,
          barcode: (input.barcode as string) ?? null,
          qr_code: (input.qr_code as string) ?? null,
          supplier_id: input.supplier_id as string,
          category_id: input.category_id as string,
          purchase_price: Number(input.purchase_price),
          selling_price: Number(input.selling_price),
          unit: input.unit as string,
          min_stock: (input.min_stock as number) ?? 5,
          description: (input.description as string) ?? null,
          image_url: (input.image_url as string) ?? null,
          status: "active",
          created_at: timestamp,
          updated_at: timestamp,
        }
        const db = getDatabase()
        await db.products.put(record)
        await queueOperation("product", id, "create", { ...record })
        return record
      },
    )
  },

  async updateProduct(
    storeId: string,
    id: string,
    input: Record<string, unknown>,
  ): Promise<ProductRecord> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const updateData: Record<string, unknown> = {}
        for (const [key, value] of Object.entries(input)) {
          if (value !== undefined) updateData[key] = value
        }
        const { data: raw, error } = await supabase
          .from("products")
          .update(updateData)
          .eq("store_id", storeId)
          .eq("id", id)
          .select("*")
          .single()
        if (error) throw error
        const record = raw as unknown as ProductRecord
        const db = getDatabase()
        await db.products.put(record)
        return record
      },
      async () => {
        // OFFLINE: update locally
        const db = getDatabase()
        const existing = await db.products.get(id)
        if (!existing) throw new Error("Product not found")
        const updated: ProductRecord = {
          ...existing,
          ...Object.fromEntries(Object.entries(input).filter(([, v]) => v !== undefined)),
          updated_at: now(),
        }
        await db.products.put(updated)
        await queueOperation("product", id, "update", { ...input, store_id: storeId })
        return updated
      },
    )
  },

  async deleteProduct(storeId: string, id: string): Promise<void> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const { error } = await supabase
          .from("products")
          .delete()
          .eq("store_id", storeId)
          .eq("id", id)
        if (error) throw error
        const db = getDatabase()
        await db.products.delete(id)
      },
      async () => {
        const db = getDatabase()
        await db.products.delete(id)
        await queueOperation("product", id, "delete", { store_id: storeId })
      },
    )
  },

  async archiveProduct(storeId: string, id: string): Promise<ProductRecord> {
    return this.updateProduct(storeId, id, { status: "archived" })
  },

  async skuExists(storeId: string, sku: string): Promise<boolean> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const { count, error } = await supabase
          .from("products")
          .select("*", { count: "exact", head: true })
          .eq("store_id", storeId)
          .eq("sku", sku)
        if (error) throw error
        return (count ?? 0) > 0
      },
      async () => {
        const db = getDatabase()
        const match = await db.products
          .where("store_id")
          .equals(storeId)
          .and((p: ProductRecord) => p.sku === sku)
          .count()
        return match > 0
      },
    )
  },

  async findBySku(storeId: string, sku: string): Promise<ProductRecord | null> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const { data, error } = await supabase
          .from("products")
          .select("*")
          .eq("store_id", storeId)
          .eq("sku", sku)
          .maybeSingle()
        if (error) throw error
        return (data as unknown as ProductRecord) ?? null
      },
      async () => {
        const db = getDatabase()
        const match = await db.products
          .where("store_id")
          .equals(storeId)
          .and((p: ProductRecord) => p.sku === sku)
          .first()
        return match ?? null
      },
    )
  },

  async findByBarcode(storeId: string, barcode: string): Promise<ProductRecord | null> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const { data, error } = await supabase
          .from("products")
          .select("*")
          .eq("store_id", storeId)
          .eq("barcode", barcode)
          .maybeSingle()
        if (error) throw error
        return (data as unknown as ProductRecord) ?? null
      },
      async () => {
        const db = getDatabase()
        const match = await db.products
          .where("store_id")
          .equals(storeId)
          .and((p: ProductRecord) => p.barcode === barcode)
          .first()
        return match ?? null
      },
    )
  },

  async findByQrCode(storeId: string, qrCode: string): Promise<ProductRecord | null> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const { data, error } = await supabase
          .from("products")
          .select("*")
          .eq("store_id", storeId)
          .eq("qr_code", qrCode)
          .maybeSingle()
        if (error) throw error
        return (data as unknown as ProductRecord) ?? null
      },
      async () => {
        const db = getDatabase()
        const match = await db.products
          .where("store_id")
          .equals(storeId)
          .and((p: ProductRecord) => p.qr_code === qrCode)
          .first()
        return match ?? null
      },
    )
  },

  async hasCurrentStock(storeId: string, productId: string): Promise<boolean> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const { count, error } = await supabase
          .from("inventory")
          .select("*", { count: "exact", head: true })
          .eq("product_id", productId)
          .gt("quantity", 0)
        if (error) throw error
        return (count ?? 0) > 0
      },
      async () => {
        const db = getDatabase()
        const inv = await db.inventory.get(productId)
        return inv ? inv.quantity > 0 : false
      },
    )
  },

  // ─── CATEGORIES ──────────────────────────────────────────

  async listCategories(
    storeId: string,
    filters: {
      search?: string
      status?: string
      page: number
      pageSize: number
    },
  ): Promise<{ data: CategoryRecord[]; count: number }> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const { search, status, page, pageSize } = filters
        const from = (page - 1) * pageSize
        const to = from + pageSize - 1

        let query = supabase
          .from("categories")
          .select("*, products(count)", { count: "exact" })
          .eq("store_id", storeId)

        if (search) {
          query = query.ilike("name", `%${search}%`)
        }
        if (status && status !== "all") {
          query = query.eq("status", status)
        }
        query = query.order("display_order", { ascending: true }).order("name", { ascending: true }).range(from, to)

        const { data: raw, count, error } = await query
        if (error) throw error

        const db = getDatabase()
        const data = (raw ?? []).map((row: Record<string, unknown>) => {
          const r = row as Record<string, unknown> & {
            products?: Array<{ count: number }>
          }
          const record: CategoryRecord = {
            id: r.id as string,
            store_id: r.store_id as string,
            name: r.name as string,
            description: (r.description as string) ?? null,
            status: r.status as "active" | "archived",
            display_order: Number(r.display_order ?? 0),
            product_count: r.products?.[0]?.count ?? 0,
            created_at: r.created_at as string,
            updated_at: r.updated_at as string,
          }
          return record
        })

        await db.categories.bulkPut(data.filter((c: CategoryRecord) => c.store_id === storeId))
        return { data, count: count ?? 0 }
      },
      async () => {
        const db = getDatabase()
        let rows = await db.categories.where("store_id").equals(storeId).toArray()
        if (filters.search) {
          rows = rows.filter((c: CategoryRecord) => matchesSearch(c.name, filters.search!))
        }
        if (filters.status && filters.status !== "all") {
          rows = rows.filter((c: CategoryRecord) => c.status === filters.status)
        }
        rows.sort((a: CategoryRecord, b: CategoryRecord) => a.display_order - b.display_order || a.name.localeCompare(b.name))
        return paginate(rows, filters.page, filters.pageSize)
      },
    )
  },

  async getCategory(storeId: string, id: string): Promise<CategoryRecord | null> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const { data, error } = await supabase
          .from("categories")
          .select("*, products(count)")
          .eq("store_id", storeId)
          .eq("id", id)
          .maybeSingle()
        if (error) throw error
        if (!data) return null
        const r = data as Record<string, unknown> & {
          products?: Array<{ count: number }>
        }
        const record: CategoryRecord = {
          id: r.id as string,
          store_id: r.store_id as string,
          name: r.name as string,
          description: (r.description as string) ?? null,
          status: r.status as "active" | "archived",
          display_order: Number(r.display_order ?? 0),
          product_count: r.products?.[0]?.count ?? 0,
          created_at: r.created_at as string,
          updated_at: r.updated_at as string,
        }
        const db = getDatabase()
        await db.categories.put(record)
        return record
      },
      async () => {
        const db = getDatabase()
        return (await db.categories.get(id)) ?? null
      },
    )
  },

  async insertCategory(
    storeId: string,
    input: Record<string, unknown>,
  ): Promise<CategoryRecord> {
    const timestamp = now()
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const { data, error } = await supabase
          .from("categories")
          .insert({
            store_id: storeId,
            name: input.name,
            description: input.description ?? null,
            display_order: input.display_order,
          })
          .select("*")
          .single()
        if (error) throw error
        const record: CategoryRecord = { ...(data as unknown as CategoryRecord), product_count: 0 }
        const db = getDatabase()
        await db.categories.put(record)
        return record
      },
      async () => {
        const id = tempId()
        const record: CategoryRecord = {
          id,
          store_id: storeId,
          name: input.name as string,
          description: (input.description as string) ?? null,
          status: "active",
          display_order: (input.display_order as number) ?? 0,
          product_count: 0,
          created_at: timestamp,
          updated_at: timestamp,
        }
        const db = getDatabase()
        await db.categories.put(record)
        await queueOperation("category", id, "create", { ...record })
        return record
      },
    )
  },

  async updateCategory(
    storeId: string,
    id: string,
    input: Record<string, unknown>,
  ): Promise<CategoryRecord> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const updateData: Record<string, unknown> = {}
        for (const [key, value] of Object.entries(input)) {
          if (value !== undefined) updateData[key] = value
        }
        const { data: raw, error } = await supabase
          .from("categories")
          .update(updateData)
          .eq("store_id", storeId)
          .eq("id", id)
          .select("*, products(count)")
          .single()
        if (error) throw error
        const r = raw as Record<string, unknown> & {
          products?: Array<{ count: number }>
        }
        const record: CategoryRecord = {
          id: r.id as string,
          store_id: r.store_id as string,
          name: r.name as string,
          description: (r.description as string) ?? null,
          status: r.status as "active" | "archived",
          display_order: Number(r.display_order ?? 0),
          product_count: r.products?.[0]?.count ?? 0,
          created_at: r.created_at as string,
          updated_at: r.updated_at as string,
        }
        const db = getDatabase()
        await db.categories.put(record)
        return record
      },
      async () => {
        const db = getDatabase()
        const existing = await db.categories.get(id)
        if (!existing) throw new Error("Category not found")
        const updated: CategoryRecord = {
          ...existing,
          ...Object.fromEntries(Object.entries(input).filter(([, v]) => v !== undefined)),
          updated_at: now(),
        }
        await db.categories.put(updated)
        await queueOperation("category", id, "update", { ...input, store_id: storeId })
        return updated
      },
    )
  },

  async deleteCategory(storeId: string, id: string): Promise<void> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const { error } = await supabase
          .from("categories")
          .delete()
          .eq("store_id", storeId)
          .eq("id", id)
        if (error) throw error
        const db = getDatabase()
        await db.categories.delete(id)
      },
      async () => {
        const db = getDatabase()
        await db.categories.delete(id)
        await queueOperation("category", id, "delete", { store_id: storeId })
      },
    )
  },

  async countCategoryProducts(storeId: string, categoryId: string): Promise<number> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const { count, error } = await supabase
          .from("products")
          .select("*", { count: "exact", head: true })
          .eq("store_id", storeId)
          .eq("category_id", categoryId)
        if (error) throw error
        return count ?? 0
      },
      async () => {
        const db = getDatabase()
        return db.products
          .where("store_id")
          .equals(storeId)
          .and((p) => p.category_id === categoryId)
          .count()
      },
    )
  },

  // ─── SUPPLIERS ───────────────────────────────────────────

  async listSuppliers(
    storeId: string,
    filters: {
      search?: string
      status?: string
      page: number
      pageSize: number
    },
  ): Promise<{ data: SupplierRecord[]; count: number }> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const { search, status, page, pageSize } = filters
        const from = (page - 1) * pageSize
        const to = from + pageSize - 1

        let query = supabase
          .from("suppliers")
          .select("*", { count: "exact" })
          .eq("store_id", storeId)

        if (search) {
          query = query.or(
            `name.ilike.%${search}%,contact_name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%`,
          )
        }
        if (status && status !== "all") {
          query = query.eq("status", status)
        }
        query = query.order("created_at", { ascending: false }).range(from, to)

        const { data, count, error } = await query
        if (error) throw error
        const db = getDatabase()
        const records = (data ?? []) as unknown as SupplierRecord[]
        await db.suppliers.bulkPut(records.filter((s) => s.store_id === storeId))
        return { data: records, count: count ?? 0 }
      },
      async () => {
        const db = getDatabase()
        let rows = await db.suppliers.where("store_id").equals(storeId).toArray()
        if (filters.search) {
          const s = filters.search.toLowerCase()
          rows = rows.filter(
            (sup) =>
              sup.name.toLowerCase().includes(s) ||
              (sup.contact_name && sup.contact_name.toLowerCase().includes(s)) ||
              (sup.email && sup.email.toLowerCase().includes(s)) ||
              (sup.phone && sup.phone.toLowerCase().includes(s)),
          )
        }
        if (filters.status && filters.status !== "all") {
          rows = rows.filter((sup) => sup.status === filters.status)
        }
        rows.sort((a, b) => b.created_at.localeCompare(a.created_at))
        return paginate(rows, filters.page, filters.pageSize)
      },
    )
  },

  async getSupplier(storeId: string, id: string): Promise<SupplierRecord | null> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const { data, error } = await supabase
          .from("suppliers")
          .select("*")
          .eq("store_id", storeId)
          .eq("id", id)
          .maybeSingle()
        if (error) throw error
        const db = getDatabase()
        if (data) await db.suppliers.put(data as unknown as SupplierRecord)
        return (data as unknown as SupplierRecord) ?? null
      },
      async () => {
        const db = getDatabase()
        return (await db.suppliers.get(id)) ?? null
      },
    )
  },

  async insertSupplier(
    storeId: string,
    input: Record<string, unknown>,
  ): Promise<SupplierRecord> {
    const timestamp = now()
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const { data, error } = await supabase
          .from("suppliers")
          .insert({ ...input, store_id: storeId })
          .select("*")
          .single()
        if (error) throw error
        const record = data as unknown as SupplierRecord
        const db = getDatabase()
        await db.suppliers.put(record)
        return record
      },
      async () => {
        const id = tempId()
        const record: SupplierRecord = {
          id,
          store_id: storeId,
          name: input.name as string,
          contact_name: (input.contact_name as string) ?? null,
          email: (input.email as string) ?? null,
          phone: (input.phone as string) ?? null,
          address: (input.address as string) ?? null,
          status: "active",
          created_at: timestamp,
          updated_at: timestamp,
        }
        const db = getDatabase()
        await db.suppliers.put(record)
        await queueOperation("supplier", id, "create", { ...record })
        return record
      },
    )
  },

  async updateSupplier(
    storeId: string,
    id: string,
    input: Record<string, unknown>,
  ): Promise<SupplierRecord> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const { data, error } = await supabase
          .from("suppliers")
          .update(input)
          .eq("store_id", storeId)
          .eq("id", id)
          .select("*")
          .single()
        if (error) throw error
        const record = data as unknown as SupplierRecord
        const db = getDatabase()
        await db.suppliers.put(record)
        return record
      },
      async () => {
        const db = getDatabase()
        const existing = await db.suppliers.get(id)
        if (!existing) throw new Error("Supplier not found")
        const updated: SupplierRecord = {
          ...existing,
          ...Object.fromEntries(Object.entries(input).filter(([, v]) => v !== undefined)),
          updated_at: now(),
        }
        await db.suppliers.put(updated)
        await queueOperation("supplier", id, "update", { ...input, store_id: storeId })
        return updated
      },
    )
  },

  async deleteSupplier(storeId: string, id: string): Promise<void> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const { error } = await supabase
          .from("suppliers")
          .delete()
          .eq("store_id", storeId)
          .eq("id", id)
        if (error) throw error
        const db = getDatabase()
        await db.suppliers.delete(id)
      },
      async () => {
        const db = getDatabase()
        await db.suppliers.delete(id)
        await queueOperation("supplier", id, "delete", { store_id: storeId })
      },
    )
  },

  async findSupplierByName(
    storeId: string,
    name: string,
    excludeId?: string,
  ): Promise<SupplierRecord | null> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const { data, error } = await supabase
          .from("suppliers")
          .select("*")
          .eq("store_id", storeId)
          .ilike("name", name)
          .limit(1)
        if (error) throw error
        const existing = (data?.[0] as SupplierRecord | undefined) ?? null
        if (!existing) return null
        return excludeId ? (existing.id !== excludeId ? existing : null) : existing
      },
      async () => {
        const db = getDatabase()
        const match = await db.suppliers
          .where("store_id")
          .equals(storeId)
          .and((s) => s.name.toLowerCase() === name.toLowerCase())
          .first()
        if (!match) return null
        return excludeId ? (match.id !== excludeId ? match : null) : match
      },
    )
  },

  async countSupplierProducts(storeId: string, supplierId: string): Promise<number> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const { count, error } = await supabase
          .from("products")
          .select("*", { count: "exact", head: true })
          .eq("store_id", storeId)
          .eq("supplier_id", supplierId)
        if (error) throw error
        return count ?? 0
      },
      async () => {
        const db = getDatabase()
        return db.products
          .where("store_id")
          .equals(storeId)
          .and((p) => p.supplier_id === supplierId)
          .count()
      },
    )
  },

  // ─── INVENTORY ───────────────────────────────────────────

  async listInventory(
    storeId: string,
    filters: {
      search?: string
      sort_by?: string
      sort_order?: string
      page: number
      pageSize: number
    },
  ): Promise<{ data: InventoryRecord[]; count: number }> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const { search, sort_by = "name", sort_order = "asc", page, pageSize } = filters
        const from = (page - 1) * pageSize
        const to = from + pageSize - 1

        let query = supabase
          .from("inventory")
          .select(
            `*, products!inner(name, sku, unit, min_stock, status, image_url, categories!inner(name), suppliers!inner(name))`,
            { count: "exact" },
          )

        if (search) {
          const { data: matched } = await supabase
            .from("products")
            .select("id")
            .or(`name.ilike.%${search}%,sku.ilike.%${search}%`)
          const ids = (matched ?? []).map((p) => p.id as string)
          if (ids.length === 0) return { data: [], count: 0 }
          query = query.in("product_id", ids)
        }

        if (sort_by === "name") {
          query = query.order("products(name)", { ascending: sort_order === "asc" })
        } else {
          const sortField = sort_by === "updated_at" ? "updated_at" : "quantity"
          query = query.order(sortField, { ascending: sort_order === "asc" })
        }
        query = query.range(from, to)

        const { data: raw, count, error } = await query
        if (error) throw error

        const db = getDatabase()
        const data = ((raw ?? []) as unknown[]).map((row) => {
          const r = row as Record<string, unknown> & {
            products?: Record<string, unknown> & {
              categories?: Record<string, unknown>
              suppliers?: Record<string, unknown>
            }
          }
          const record: InventoryRecord = {
            id: r.id as string,
            product_id: r.product_id as string,
            quantity: Number(r.quantity),
            updated_at: r.updated_at as string,
            product_name: (r.products?.name as string) ?? "",
            product_sku: (r.products?.sku as string) ?? "",
            product_unit: (r.products?.unit as string) ?? "",
            product_min_stock: Number(r.products?.min_stock ?? 0),
            product_status: (r.products?.status as string) ?? "active",
            product_image_url: (r.products?.image_url as string) ?? null,
            category_name: (r.products?.categories?.name as string) ?? null,
            supplier_name: (r.products?.suppliers?.name as string) ?? null,
          }
          return record
        })
        await db.inventory.bulkPut(data)
        return { data, count: count ?? 0 }
      },
      async () => {
        const db = getDatabase()
        let rows = await db.inventory.toArray()
        if (filters.search) {
          const s = filters.search.toLowerCase()
          rows = rows.filter(
            (i) => i.product_name.toLowerCase().includes(s) || i.product_sku.toLowerCase().includes(s),
          )
        }
        const sortField = (filters.sort_by ?? "name") as keyof InventoryRecord
        const asc = filters.sort_order !== "desc"
        rows.sort((a, b) => {
          const av = a[sortField] ?? ""
          const bv = b[sortField] ?? ""
          if (av < bv) return asc ? -1 : 1
          if (av > bv) return asc ? 1 : -1
          return 0
        })
        return paginate(rows, filters.page, filters.pageSize)
      },
    )
  },

  async getInventoryItem(storeId: string, productId: string): Promise<InventoryRecord | null> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const { data: raw, error } = await supabase
          .from("inventory")
          .select(
            `*, products!inner(name, sku, unit, min_stock, status, image_url, categories!inner(name), suppliers!inner(name))`,
          )
          .eq("product_id", productId)
          .maybeSingle()
        if (error) throw error
        if (!raw) return null
        const r = raw as Record<string, unknown> & {
          products?: Record<string, unknown> & {
            categories?: Record<string, unknown>
            suppliers?: Record<string, unknown>
          }
        }
        const record: InventoryRecord = {
          id: r.id as string,
          product_id: r.product_id as string,
          quantity: Number(r.quantity),
          updated_at: r.updated_at as string,
          product_name: (r.products?.name as string) ?? "",
          product_sku: (r.products?.sku as string) ?? "",
          product_unit: (r.products?.unit as string) ?? "",
          product_min_stock: Number(r.products?.min_stock ?? 0),
          product_status: (r.products?.status as string) ?? "active",
          product_image_url: (r.products?.image_url as string) ?? null,
          category_name: (r.products?.categories?.name as string) ?? null,
          supplier_name: (r.products?.suppliers?.name as string) ?? null,
        }
        const db = getDatabase()
        await db.inventory.put(record)
        return record
      },
      async () => {
        const db = getDatabase()
        return (await db.inventory.get(productId)) ?? null
      },
    )
  },

  // ─── STOCK MOVEMENTS (RPC when online, local when offline) ───

  async executeStockMovement(input: {
    store_id: string
    product_id: string
    type: "STOCK_IN" | "STOCK_OUT"
    quantity: number
    unit_cost?: number | null
    selling_price?: number | null
    supplier_id?: string | null
    invoice_number?: string | null
    received_by?: string | null
    transaction_date?: string | null
    reference?: string | null
    notes?: string | null
    customer_name?: string | null
    sold_by?: string | null
  }): Promise<{ transaction: TransactionRecord; quantity: number }> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const rpcParams: Record<string, unknown> = {
          p_store_id: input.store_id,
          p_product_id: input.product_id,
          p_type: input.type,
          p_quantity: input.quantity,
        }
        if (input.unit_cost !== undefined) rpcParams.p_unit_cost = input.unit_cost
        if (input.selling_price !== undefined) rpcParams.p_selling_price = input.selling_price
        if (input.supplier_id !== undefined) rpcParams.p_supplier_id = input.supplier_id
        if (input.invoice_number !== undefined) rpcParams.p_invoice_number = input.invoice_number
        if (input.received_by !== undefined) rpcParams.p_received_by = input.received_by
        if (input.transaction_date !== undefined) rpcParams.p_transaction_date = input.transaction_date
        if (input.reference !== undefined) rpcParams.p_reference = input.reference
        if (input.notes !== undefined) rpcParams.p_notes = input.notes
        if (input.customer_name !== undefined) rpcParams.p_customer_name = input.customer_name
        if (input.sold_by !== undefined) rpcParams.p_sold_by = input.sold_by

        const { data, error } = await supabase.rpc("record_stock_movement", rpcParams)
        if (error) throw error

        const result = data as unknown as {
          transaction: Record<string, unknown>
          quantity: number
        }
        const txn = result.transaction as unknown as TransactionRecord

        // Update local cache
        const db = getDatabase()
        await db.transactions.put(txn)
        const inv = await db.inventory.get(input.product_id)
        if (inv) {
          await db.inventory.put({ ...inv, quantity: Number(result.quantity), updated_at: now() })
        }

        return { transaction: txn, quantity: Number(result.quantity) }
      },
      async () => {
        // OFFLINE: execute locally
        const db = getDatabase()
        const timestamp = now()
        const txnId = tempId()

        // Get current inventory
        const inv = await db.inventory.get(input.product_id)
        const inventoryBefore = inv?.quantity ?? 0
        let inventoryAfter: number

        if (input.type === "STOCK_IN") {
          inventoryAfter = inventoryBefore + input.quantity
        } else {
          inventoryAfter = inventoryBefore - input.quantity
        }

        const txn: TransactionRecord = {
          id: txnId,
          product_id: input.product_id,
          supplier_id: input.supplier_id ?? null,
          category_id: null,
          type: input.type,
          quantity: input.quantity,
          unit_cost: input.unit_cost ? Number(input.unit_cost) : 0,
          selling_price: input.selling_price ? Number(input.selling_price) : 0,
          inventory_before: inventoryBefore,
          inventory_after: inventoryAfter,
          reference: input.reference ?? null,
          invoice_number: input.invoice_number ?? null,
          notes: input.notes ?? null,
          received_by: input.received_by ?? null,
          customer_name: input.customer_name ?? null,
          sold_by: input.sold_by ?? null,
          transaction_date: input.transaction_date ?? timestamp,
          created_by: null,
          created_at: timestamp,
          updated_at: timestamp,
          status: "completed",
          product_name: null,
          product_sku: null,
          store_id: input.store_id,
          category_name: null,
        }

        // Update inventory
        if (inv) {
          await db.inventory.put({ ...inv, quantity: inventoryAfter, updated_at: timestamp })
        } else {
          await db.inventory.put({
            id: input.product_id,
            product_id: input.product_id,
            quantity: inventoryAfter,
            updated_at: timestamp,
            product_name: "",
            product_sku: "",
            product_unit: "",
            product_min_stock: 0,
            product_status: "active",
            product_image_url: null,
            category_name: null,
            supplier_name: null,
          })
        }

        await db.transactions.put(txn)
        await queueOperation(input.type === "STOCK_IN" ? "stock_in" : "stock_out", txnId, "stock_movement", {
          ...input,
          inventory_before: inventoryBefore,
          inventory_after: inventoryAfter,
        })

        return { transaction: txn, quantity: inventoryAfter }
      },
    )
  },

  // ─── TRANSACTIONS ────────────────────────────────────────

  async listTransactions(
    storeId: string,
    filters: {
      search?: string
      product_id?: string
      category_id?: string
      supplier_id?: string
      type?: string
      status?: string
      date_from?: string
      date_to?: string
      sortBy?: string
      sortOrder?: string
      page: number
      pageSize: number
    },
  ): Promise<{ data: TransactionRecord[]; count: number }> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const from = (filters.page - 1) * filters.pageSize
        const to = from + filters.pageSize - 1

        let query = supabase
          .from("inventory_transactions")
          .select("*, products(name, sku), suppliers(name)", { count: "exact" })
          .eq("store_id", storeId)

        if (filters.search) {
          const q = filters.search
          query = query.or(
            `product_name.ilike.%${q}%,product_sku.ilike.%${q}%,reference.ilike.%${q}%,category_name.ilike.%${q}%,customer_name.ilike.%${q}%`,
          )
        }
        if (filters.product_id) query = query.eq("product_id", filters.product_id)
        if (filters.category_id) query = query.eq("category_id", filters.category_id)
        if (filters.supplier_id) query = query.eq("supplier_id", filters.supplier_id)
        if (filters.type) query = query.eq("type", filters.type)
        if (filters.status) query = query.eq("status", filters.status)
        if (filters.date_from) query = query.gte("created_at", filters.date_from)
        if (filters.date_to) query = query.lte("created_at", filters.date_to)

        const sortCol = filters.sortBy ?? "created_at"
        const asc = filters.sortOrder === "asc"
        query = query.order(sortCol, { ascending: asc }).range(from, to)

        const { data: raw, count, error } = await query
        if (error) throw error

        const db = getDatabase()
        const data = ((raw ?? []) as unknown[]).map((row) => {
          const r = row as Record<string, unknown> & {
            products?: Record<string, unknown>
            suppliers?: Record<string, unknown>
          }
          const txn: TransactionRecord = {
            id: r.id as string,
            product_id: (r.product_id as string) ?? null,
            supplier_id: (r.supplier_id as string) ?? null,
            category_id: (r.category_id as string) ?? null,
            type: r.type as string,
            quantity: Number(r.quantity),
            unit_cost: Number(r.unit_cost ?? 0),
            selling_price: Number(r.selling_price ?? 0),
            inventory_before: r.inventory_before == null ? null : Number(r.inventory_before),
            inventory_after: r.inventory_after == null ? null : Number(r.inventory_after),
            reference: (r.reference as string) ?? null,
            invoice_number: (r.invoice_number as string) ?? null,
            notes: (r.notes as string) ?? null,
            received_by: (r.received_by as string) ?? null,
            customer_name: (r.customer_name as string) ?? null,
            sold_by: (r.sold_by as string) ?? null,
            transaction_date: r.transaction_date as string,
            created_by: (r.created_by as string) ?? null,
            created_at: r.created_at as string,
            updated_at: r.updated_at as string,
            status: r.status as string,
            product_name: (r.products?.name as string) ?? (r.product_name as string) ?? null,
            product_sku: (r.products?.sku as string) ?? (r.product_sku as string) ?? null,
            store_id: (r.store_id as string) ?? null,
            category_name: (r.category_name as string) ?? null,
          }
          return txn
        })

        await db.transactions.bulkPut(data.filter((t) => t.store_id === storeId))
        return { data, count: count ?? 0 }
      },
      async () => {
        const db = getDatabase()
        let rows = await db.transactions.where("store_id").equals(storeId).toArray()
        if (filters.search) {
          const s = filters.search.toLowerCase()
          rows = rows.filter(
            (t) =>
              (t.product_name && t.product_name.toLowerCase().includes(s)) ||
              (t.product_sku && t.product_sku.toLowerCase().includes(s)) ||
              (t.reference && t.reference.toLowerCase().includes(s)) ||
              (t.customer_name && t.customer_name.toLowerCase().includes(s)),
          )
        }
        if (filters.type) rows = rows.filter((t) => t.type === filters.type)
        if (filters.status) rows = rows.filter((t) => t.status === filters.status)
        if (filters.product_id) rows = rows.filter((t) => t.product_id === filters.product_id)
        rows.sort((a, b) => b.created_at.localeCompare(a.created_at))
        return paginate(rows, filters.page, filters.pageSize)
      },
    )
  },

  async getTransaction(storeId: string, id: string): Promise<TransactionRecord | null> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const { data: raw, error } = await supabase
          .from("inventory_transactions")
          .select("*, products(name, sku), suppliers(name)")
          .eq("store_id", storeId)
          .eq("id", id)
          .maybeSingle()
        if (error) throw error
        if (!raw) return null
        const r = raw as Record<string, unknown> & {
          products?: Record<string, unknown>
          suppliers?: Record<string, unknown>
        }
        const txn: TransactionRecord = {
          id: r.id as string,
          product_id: (r.product_id as string) ?? null,
          supplier_id: (r.supplier_id as string) ?? null,
          category_id: (r.category_id as string) ?? null,
          type: r.type as string,
          quantity: Number(r.quantity),
          unit_cost: Number(r.unit_cost ?? 0),
          selling_price: Number(r.selling_price ?? 0),
          inventory_before: r.inventory_before == null ? null : Number(r.inventory_before),
          inventory_after: r.inventory_after == null ? null : Number(r.inventory_after),
          reference: (r.reference as string) ?? null,
          invoice_number: (r.invoice_number as string) ?? null,
          notes: (r.notes as string) ?? null,
          received_by: (r.received_by as string) ?? null,
          customer_name: (r.customer_name as string) ?? null,
          sold_by: (r.sold_by as string) ?? null,
          transaction_date: r.transaction_date as string,
          created_by: (r.created_by as string) ?? null,
          created_at: r.created_at as string,
          updated_at: r.updated_at as string,
          status: r.status as string,
          product_name: (r.products?.name as string) ?? (r.product_name as string) ?? null,
          product_sku: (r.products?.sku as string) ?? (r.product_sku as string) ?? null,
          store_id: (r.store_id as string) ?? null,
          category_name: (r.category_name as string) ?? null,
        }
        const db = getDatabase()
        await db.transactions.put(txn)
        return txn
      },
      async () => {
        const db = getDatabase()
        return (await db.transactions.get(id)) ?? null
      },
    )
  },

  async generateTransactionReference(
    type: string,
  ): Promise<string> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const { data, error } = await supabase.rpc("generate_transaction_reference", {
          p_type: type,
        })
        if (error) throw error
        return data as string
      },
      async () => {
        // Offline: generate temp reference
        return `LOCAL-${type}-${Date.now()}`
      },
    )
  },

  // ─── SCANNER ─────────────────────────────────────────────

  async findProductByBarcodeOrQr(
    storeId: string,
    value: string,
  ): Promise<{ id: string; name: string; sku: string; barcode: string | null; qr_code: string | null; status: string } | null> {
    return tryOnline<{ id: string; name: string; sku: string; barcode: string | null; qr_code: string | null; status: string } | null>(
      async () => {
        const supabase = createBrowserSupabase()
        const { data: raw, error } = await supabase
          .from("products")
          .select("*")
          .eq("store_id", storeId)
          .or(`barcode.eq.${value},qr_code.eq.${value}`)
          .limit(1)
        if (error) throw error
        if (!raw || raw.length === 0) return null
        const r = raw[0] as Record<string, unknown>
        return {
          id: r.id as string,
          name: r.name as string,
          sku: r.sku as string,
          barcode: (r.barcode as string) ?? null,
          qr_code: (r.qr_code as string) ?? null,
          status: r.status as string,
        }
      },
      async () => {
        const db = getDatabase()
        const match = await db.products
          .where("store_id")
          .equals(storeId)
          .and((p) => p.barcode === value || p.qr_code === value)
          .first()
        if (!match) return null
        return {
          id: match.id,
          name: match.name,
          sku: match.sku,
          barcode: match.barcode,
          qr_code: match.qr_code,
          status: match.status,
        }
      },
    )
  },

  async findProductBySku(
    storeId: string,
    sku: string,
  ): Promise<{ id: string; name: string; sku: string; barcode: string | null; qr_code: string | null; status: string } | null> {
    return tryOnline<{ id: string; name: string; sku: string; barcode: string | null; qr_code: string | null; status: string } | null>(
      async () => {
        const supabase = createBrowserSupabase()
        const { data, error } = await supabase
          .from("products")
          .select("*")
          .eq("store_id", storeId)
          .eq("sku", sku.trim())
          .maybeSingle()
        if (error) throw error
        if (!data) return null
        const r = data as Record<string, unknown>
        return {
          id: r.id as string,
          name: r.name as string,
          sku: r.sku as string,
          barcode: (r.barcode as string) ?? null,
          qr_code: (r.qr_code as string) ?? null,
          status: r.status as string,
        }
      },
      async () => {
        const db = getDatabase()
        const match = await db.products
          .where("store_id")
          .equals(storeId)
          .and((p) => p.sku === sku.trim())
          .first()
        if (!match) return null
        return {
          id: match.id,
          name: match.name,
          sku: match.sku,
          barcode: match.barcode,
          qr_code: match.qr_code,
          status: match.status,
        }
      },
    )
  },

  // ─── DASHBOARD ───────────────────────────────────────────

  async getDashboardSummary(storeId: string): Promise<unknown> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const { data, error } = await supabase.rpc("get_dashboard_summary", {
          p_store_id: storeId,
        })
        if (error) throw error
        const db = getDatabase()
        await db.dashboard_cache.put({
          key: `summary-${storeId}`,
          data,
          cachedAt: now(),
        })
        return data
      },
      async () => {
        const db = getDatabase()
        const cached = await db.dashboard_cache.get(`summary-${storeId}`)
        return cached?.data ?? null
      },
    )
  },

  async getDashboardProductOptions(storeId: string): Promise<Array<{ id: string; name: string; sku: string }>> {
    return tryOnline(
      async () => {
        const supabase = createBrowserSupabase()
        const { data, error } = await supabase
          .from("products")
          .select("id, name, sku")
          .eq("store_id", storeId)
          .order("name", { ascending: true })
          .limit(500)
        if (error) throw error
        return (data ?? []) as Array<{ id: string; name: string; sku: string }>
      },
      async () => {
        const db = getDatabase()
        const products = await db.products
          .where("store_id")
          .equals(storeId)
          .and((p) => p.status === "active")
          .toArray()
        return products
          .sort((a, b) => a.name.localeCompare(b.name))
          .slice(0, 500)
          .map((p) => ({ id: p.id, name: p.name, sku: p.sku }))
      },
    )
  },

  // ─── QUEUE MANAGEMENT ────────────────────────────────────

  async getPendingOperations(): Promise<PendingOperation[]> {
    const db = getDatabase()
    return db.pending_operations
      .where("status")
      .equals("pending")
      .toArray()
  },

  async markOperationSyncing(id: string): Promise<void> {
    const db = getDatabase()
    const op = await db.pending_operations.get(id)
    if (op) {
      await db.pending_operations.put({
        ...op,
        status: "syncing",
        lastAttemptAt: now(),
      })
    }
  },

  async markOperationCompleted(id: string): Promise<void> {
    const db = getDatabase()
    const op = await db.pending_operations.get(id)
    if (op) {
      await db.pending_operations.put({
        ...op,
        status: "completed",
      })
    }
  },

  async markOperationFailed(id: string, error: string): Promise<void> {
    const db = getDatabase()
    const op = await db.pending_operations.get(id)
    if (op) {
      await db.pending_operations.put({
        ...op,
        status: "failed",
        retryCount: op.retryCount + 1,
        errorMessage: error,
        lastAttemptAt: now(),
      })
    }
  },

  async clearCompletedOperations(): Promise<void> {
    const db = getDatabase()
    await db.pending_operations.where("status").equals("completed").delete()
  },

  async clearAllData(): Promise<void> {
    const db = getDatabase()
    await db.transaction(
      "rw",
      [
        db.products,
        db.categories,
        db.suppliers,
        db.inventory,
        db.transactions,
        db.pending_operations,
        db.sync_metadata,
        db.dashboard_cache,
      ],
      async () => {
        await db.products.clear()
        await db.categories.clear()
        await db.suppliers.clear()
        await db.inventory.clear()
        await db.transactions.clear()
        await db.pending_operations.clear()
        await db.sync_metadata.clear()
        await db.dashboard_cache.clear()
      },
    )
  },
}
