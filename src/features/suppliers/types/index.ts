export interface Supplier {
  id: string
  store_id: string
  name: string
  contact_name: string | null
  email: string | null
  phone: string | null
  address: string | null
  status: "active" | "archived"
  created_at: string
  updated_at: string
}

export interface CreateSupplierInput {
  name: string
  contact_name?: string
  email?: string
  phone?: string
  address?: string
}

export type UpdateSupplierInput = Partial<CreateSupplierInput>

export interface SupplierFilters {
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
