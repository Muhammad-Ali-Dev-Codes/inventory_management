import { inventoryRepo } from "../repositories/inventory-repo"
import type {
  InventoryWithProduct,
  InventoryFilters,
  PaginatedResult,
  InventoryStatus,
} from "../types"

function computeStatus(
  quantity: number,
  minStock: number,
  productStatus: string,
): InventoryStatus {
  if (productStatus === "archived") return "archived"
  if (quantity === 0) return "out_of_stock"
  if (quantity <= minStock) return "low_stock"
  return "in_stock"
}

const MAX_FETCH_ROWS = 100_000

function enrich(
  raw: Awaited<ReturnType<typeof inventoryRepo.list>>["data"][number],
): InventoryWithProduct {
  const status = computeStatus(
    raw.quantity,
    raw.product_min_stock,
    raw.product_status,
  )
  return {
    id: raw.id,
    product_id: raw.product_id,
    quantity: raw.quantity,
    updated_at: raw.updated_at,
    product_name: raw.product_name,
    product_sku: raw.product_sku,
    product_unit: raw.product_unit,
    product_min_stock: raw.product_min_stock,
    product_status: raw.product_status as "active" | "archived",
    product_image_url: raw.product_image_url,
    category_name: raw.category_name ?? undefined,
    supplier_name: raw.supplier_name ?? undefined,
    reserved_quantity: 0,
    available_quantity: raw.quantity,
    inventory_status: status,
  }
}

export const inventoryService = {
  async list(
    storeId: string,
    filters: InventoryFilters,
  ): Promise<PaginatedResult<InventoryWithProduct>> {
    const { low_stock_only, out_of_stock_only, status } = filters

    const hasStatusFilter = Boolean(
      low_stock_only || out_of_stock_only || (status && status !== "all"),
    )

    const { data: raw, count } = await inventoryRepo.list(storeId, {
      ...filters,
      low_stock_only: undefined,
      out_of_stock_only: undefined,
      status: status === "archived" ? "all" : status,
      // Status is derived from inventory.quantity + products.min_stock, which
      // PostgREST cannot filter on (embedded columns). Fetch all matching rows
      // once, filter client-side, then paginate so counts/pageCount stay exact.
      page: hasStatusFilter ? 1 : filters.page,
      pageSize: hasStatusFilter ? MAX_FETCH_ROWS : filters.pageSize,
    } as InventoryFilters)

    let data = raw.map(enrich)

    if (status && status !== "all") {
      data = data.filter((item) => item.inventory_status === status)
    }
    if (low_stock_only) {
      data = data.filter((item) => item.inventory_status === "low_stock")
    }
    if (out_of_stock_only) {
      data = data.filter((item) => item.inventory_status === "out_of_stock")
    }

    const adjustedCount = hasStatusFilter ? data.length : count
    const start = (filters.page - 1) * filters.pageSize
    const pageData = hasStatusFilter
      ? data.slice(start, start + filters.pageSize)
      : data

    return {
      data: pageData,
      count: adjustedCount,
      page: filters.page,
      pageSize: filters.pageSize,
      pageCount: Math.ceil(adjustedCount / filters.pageSize),
    }
  },

  async getById(
    storeId: string,
    productId: string,
  ): Promise<InventoryWithProduct | null> {
    const raw = await inventoryRepo.getByProductId(storeId, productId)
    if (!raw) return null
    return enrich(raw)
  },
}
