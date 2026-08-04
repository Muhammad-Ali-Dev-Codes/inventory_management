export interface Category {
  id: string
  store_id: string
  name: string
  description: string | null
  status: "active" | "archived"
  display_order: number
  product_count: number
  created_at: string
  updated_at: string
}

export interface CreateCategoryInput {
  name: string
  description?: string
  display_order?: number
}

export interface UpdateCategoryInput extends Partial<CreateCategoryInput> {
  status?: "active" | "archived"
}

export interface CategoryFilters {
  search?: string
  status?: "active" | "archived" | "all"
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
