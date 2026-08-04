export type InventoryStatus = "in_stock" | "low_stock" | "out_of_stock" | "archived"

export interface Inventory {
  id: string
  product_id: string
  quantity: number
  updated_at: string
}

export interface InventoryWithProduct extends Inventory {
  product_name: string
  product_sku: string
  product_unit: string
  product_min_stock: number
  product_status: "active" | "archived"
  product_image_url: string | null
  category_name?: string
  supplier_name?: string
  reserved_quantity: number
  available_quantity: number
  inventory_status: InventoryStatus
}

export interface InventoryFilters {
  search?: string
  category_id?: string
  supplier_id?: string
  status?: InventoryStatus | "all"
  low_stock_only?: boolean
  out_of_stock_only?: boolean
  sort_by?: "name" | "quantity" | "updated_at"
  sort_order?: "asc" | "desc"
  page: number
  pageSize: number
}

export interface PaginatedResult<T> {
  data: T[]
  count: number
  page: number
  pageSize: number
  pageCount: number
}
