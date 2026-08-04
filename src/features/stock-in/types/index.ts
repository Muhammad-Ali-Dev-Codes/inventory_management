export interface StockInTransaction {
  id: string
  product_id: string | null
  supplier_id: string | null
  type: "STOCK_IN"
  quantity: number
  unit_cost: number
  reference: string | null
  invoice_number: string | null
  notes: string | null
  received_by: string | null
  transaction_date: string
  created_by: string | null
  created_at: string
}

export interface StockInWithProduct extends StockInTransaction {
  product_name: string
  product_sku: string
  supplier_name: string | null
}

export interface CreateStockInInput {
  product_id: string
  supplier_id: string
  quantity: number
  unit_cost: number
  reference?: string
  invoice_number?: string
  notes?: string
  received_by?: string
  transaction_date?: string
}

export interface StockInFilters {
  search?: string
  supplier_id?: string
  date_from?: string
  date_to?: string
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

export interface StockInResult {
  transaction: StockInTransaction
  new_quantity: number
}
