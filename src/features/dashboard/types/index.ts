export interface DashboardFilters {
  date_from?: string
  date_to?: string
  category_id?: string
  supplier_id?: string
  product_id?: string
  status?: "active" | "archived" | "all"
  search?: string
}

export interface KpiData {
  total_products: number
  total_categories: number
  total_suppliers: number
  current_inventory_qty: number
  stock_in_today: number
  stock_out_today: number
  low_stock_count: number
  out_of_stock_count: number
}

export interface InventorySummary {
  total_quantity: number
  total_purchase_value: number
  total_selling_value: number
  profit_potential: number
}

export interface LowStockItem {
  product_id: string
  name: string
  sku: string
  quantity: number
  min_stock: number
  unit: string | null
}

export interface RecentStockIn {
  id: string
  product_name: string
  product_sku: string
  quantity: number
  unit_cost: number
  reference: string | null
  created_at: string
}

export interface RecentStockOut {
  id: string
  product_name: string
  product_sku: string
  quantity: number
  selling_price: number
  customer_name: string | null
  created_at: string
}

export interface RecentEntity {
  id: string
  name: string
  created_at: string
}

export interface RecentActivity {
  stock_in: RecentStockIn[]
  stock_out: RecentStockOut[]
  products: RecentEntity[]
  suppliers: RecentEntity[]
  categories: RecentEntity[]
}

export interface ChartPoint {
  label: string
  value: number
}

export interface DualChartPoint {
  label: string
  stock_in: number
  stock_out: number
  net: number
}

export interface DashboardCharts {
  stock_in_vs_out: DualChartPoint[]
  inventory_movement: ChartPoint[]
  daily: ChartPoint[]
  weekly: ChartPoint[]
  monthly: ChartPoint[]
  categories: ChartPoint[]
  suppliers: ChartPoint[]
  status: ChartPoint[]
}

export interface DashboardSummary {
  kpis: KpiData
  inventory: InventorySummary
  low_stock: LowStockItem[]
  out_of_stock: LowStockItem[]
  activity: RecentActivity
  charts: DashboardCharts
}

export type TimeGranularity = "day" | "week" | "month"

export interface RpcTxn {
  type: string
  quantity: number
  created_at: string
}

export interface DashboardRpcResult {
  product_count: number
  category_count: number
  supplier_count: number
  today: { stock_in: number; stock_out: number }
  inventory_summary: InventorySummary & {
    low_stock: LowStockItem[]
    out_of_stock: LowStockItem[]
  }
  range_txns: RpcTxn[]
  categories: ChartPoint[]
  suppliers: ChartPoint[]
  status: ChartPoint[]
  recent: RecentActivity
}
