export const TRANSACTION_TYPES = [
  "STOCK_IN",
  "STOCK_OUT",
  "ADJUSTMENT",
  "TRANSFER",
  "RETURN",
  "DAMAGE",
] as const
export type TransactionType = (typeof TRANSACTION_TYPES)[number]

export const TRANSACTION_STATUSES = [
  "completed",
  "pending",
  "cancelled",
  "void",
] as const
export type TransactionStatus = (typeof TRANSACTION_STATUSES)[number]

export type TransactionSortBy =
  | "created_at"
  | "transaction_date"
  | "product_name"
  | "quantity"
  | "type"
export type TransactionSortOrder = "asc" | "desc"

export interface Transaction {
  id: string
  product_id: string | null
  supplier_id: string | null
  category_id: string | null
  type: TransactionType
  quantity: number
  unit_cost: number
  selling_price: number
  inventory_before: number | null
  inventory_after: number | null
  reference: string | null
  invoice_number: string | null
  notes: string | null
  received_by: string | null
  customer_name: string | null
  sold_by: string | null
  transaction_date: string
  created_by: string | null
  created_at: string
  updated_at: string
  status: TransactionStatus
  product_name: string | null
  product_sku: string | null
  store_id: string | null
}

export interface TransactionWithRelations extends Transaction {
  product_name: string
  product_sku: string
  category_name: string | null
  supplier_name: string | null
}

export interface TransactionFilters {
  search?: string
  product_id?: string
  category_id?: string
  supplier_id?: string
  type?: TransactionType | ""
  status?: TransactionStatus | ""
  date_from?: string
  date_to?: string
  sortBy: TransactionSortBy
  sortOrder: TransactionSortOrder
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
