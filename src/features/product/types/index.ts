export interface Product {
  id: string
  store_id: string
  name: string
  sku: string
  barcode: string | null
  qr_code: string | null
  supplier_id: string
  category_id: string
  purchase_price: number
  selling_price: number
  unit: string
  min_stock: number
  description: string | null
  image_url: string | null
  status: "active" | "archived"
  created_at: string
  updated_at: string
}

export interface ProductWithRelations extends Product {
  category_name?: string
  supplier_name?: string
  stock_quantity?: number
}

export interface CreateProductInput {
  name: string
  sku: string
  barcode?: string
  qr_code?: string
  supplier_id: string
  category_id: string
  purchase_price: number
  selling_price: number
  unit: string
  min_stock?: number
  description?: string
  image_url?: string
}

export interface UpdateProductInput extends Partial<CreateProductInput> {
  status?: "active" | "archived"
}

export type ProductSortField = "name" | "sku" | "selling_price" | "created_at" | "updated_at"

export interface ProductFilters {
  search?: string
  status?: "active" | "archived" | "all"
  category_id?: string
  supplier_id?: string
  sort_by?: ProductSortField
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

export interface DeleteResult {
  success: boolean
  blocked: boolean
  warning?: string
}
