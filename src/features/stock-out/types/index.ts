export interface StockOutTransaction {
  id: string
  product_id: string | null
  type: "STOCK_OUT"
  quantity: number
  selling_price: number
  reference: string | null
  customer_name: string | null
  notes: string | null
  sold_by: string | null
  created_by: string | null
  created_at: string
}

export interface StockOutWithProduct extends StockOutTransaction {
  product_name: string
  product_sku: string
  product_barcode: string | null
}

export interface CreateStockOutInput {
  product_id: string
  quantity: number
  selling_price: number
  reference?: string
  customer_name?: string
  notes?: string
  sold_by?: string
}

export interface StockOutFilters {
  search?: string
  product_id?: string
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

export interface StockOutResult {
  transaction: StockOutTransaction
  current_quantity: number
}
