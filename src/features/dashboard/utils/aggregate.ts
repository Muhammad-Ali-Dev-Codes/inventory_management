import {
  addDays,
  addMonths,
  addWeeks,
  format,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "date-fns"
import type {
  ChartPoint,
  DualChartPoint,
  InventorySummary,
  LowStockItem,
  TimeGranularity,
} from "../types"

export interface TxnInput {
  type: string
  quantity: number
  created_at: string
}

export interface InventoryInput {
  product_id: string
  name: string
  sku: string
  quantity: number
  min_stock: number
  purchase_price: number | null
  selling_price: number | null
  status: string
  unit: string | null
  category_name?: string | null
  supplier_name?: string | null
}

export interface ProductStatusInput {
  status: string
}

function toNumber(value: unknown): number {
  const n = Number(value ?? 0)
  return Number.isFinite(n) ? n : 0
}

export function computeInventorySummary(rows: InventoryInput[]): InventorySummary {
  let total_quantity = 0
  let total_purchase_value = 0
  let total_selling_value = 0

  for (const row of rows) {
    const qty = toNumber(row.quantity)
    total_quantity += qty
    total_purchase_value += qty * toNumber(row.purchase_price)
    total_selling_value += qty * toNumber(row.selling_price)
  }

  return {
    total_quantity,
    total_purchase_value,
    total_selling_value,
    profit_potential: total_selling_value - total_purchase_value,
  }
}

/**
 * Classifies active products into low-stock (0 < qty <= min_stock) and
 * out-of-stock (qty === 0). Archived products are excluded from alerts.
 */
export function classifyStockLevels(
  rows: InventoryInput[],
): { low_stock: LowStockItem[]; out_of_stock: LowStockItem[] } {
  const low_stock: LowStockItem[] = []
  const out_of_stock: LowStockItem[] = []

  for (const row of rows) {
    if (row.status !== "active") continue
    const quantity = toNumber(row.quantity)
    if (quantity <= 0) {
      out_of_stock.push({
        product_id: row.product_id,
        name: row.name,
        sku: row.sku,
        quantity,
        min_stock: toNumber(row.min_stock),
        unit: row.unit ?? null,
      })
    } else if (quantity <= toNumber(row.min_stock)) {
      low_stock.push({
        product_id: row.product_id,
        name: row.name,
        sku: row.sku,
        quantity,
        min_stock: toNumber(row.min_stock),
        unit: row.unit ?? null,
      })
    }
  }

  low_stock.sort((a, b) => a.quantity - b.quantity)
  out_of_stock.sort((a, b) => a.name.localeCompare(b.name))

  return { low_stock, out_of_stock }
}

export function computeTodayStats(txns: TxnInput[]): {
  stock_in_today: number
  stock_out_today: number
} {
  let stock_in_today = 0
  let stock_out_today = 0
  for (const t of txns) {
    if (t.type === "STOCK_IN") stock_in_today += toNumber(t.quantity)
    else if (t.type === "STOCK_OUT") stock_out_today += toNumber(t.quantity)
  }
  return { stock_in_today, stock_out_today }
}

function bucketStart(date: Date, granularity: TimeGranularity): Date {
  if (granularity === "week") return startOfWeek(date, { weekStartsOn: 1 })
  if (granularity === "month") return startOfMonth(date)
  return startOfDay(date)
}

function bucketLabel(date: Date, granularity: TimeGranularity, includeYear: boolean): string {
  if (granularity === "month") return format(date, "MMM yyyy")
  return includeYear ? format(date, "MMM d, yyyy") : format(date, "MMM d")
}

function nextBucket(date: Date, granularity: TimeGranularity): Date {
  if (granularity === "week") return addWeeks(date, 1)
  if (granularity === "month") return addMonths(date, 1)
  return addDays(date, 1)
}

function buildBuckets(
  start: Date,
  end: Date,
  granularity: TimeGranularity,
): { label: string; start: Date }[] {
  const buckets: { label: string; start: Date }[] = []
  const first = bucketStart(start, granularity)
  const last = bucketStart(end, granularity)
  // Day/week labels omit the year ("Feb 3"); include it when the range spans
  // a year boundary so multi-year ranges don't produce colliding bucket keys.
  const includeYear = start.getFullYear() !== end.getFullYear()
  for (let d = first; d <= last; d = nextBucket(d, granularity)) {
    buckets.push({ label: bucketLabel(d, granularity, includeYear), start: d })
  }
  return buckets
}

function indexByLabel(buckets: { label: string; start: Date }[]): Map<string, number> {
  return new Map(buckets.map((b, i) => [b.label, i]))
}

/**
 * Stock In vs Stock Out quantities per time bucket. Every bucket in the range
 * is present (zero-filled) so charts render a continuous axis.
 */
export function buildStockInOutSeries(
  txns: TxnInput[],
  start: Date,
  end: Date,
  granularity: TimeGranularity,
): DualChartPoint[] {
  const buckets = buildBuckets(start, end, granularity)
  const includeYear = start.getFullYear() !== end.getFullYear()
  const series: DualChartPoint[] = buckets.map((b) => ({
    label: b.label,
    stock_in: 0,
    stock_out: 0,
    net: 0,
  }))
  const index = indexByLabel(buckets)

  for (const t of txns) {
    const b = bucketStart(new Date(t.created_at), granularity)
    const i = index.get(bucketLabel(b, granularity, includeYear))
    if (i === undefined) continue
    if (t.type === "STOCK_IN") series[i].stock_in += toNumber(t.quantity)
    else if (t.type === "STOCK_OUT") series[i].stock_out += toNumber(t.quantity)
  }

  for (const s of series) s.net = s.stock_in - s.stock_out
  return series
}

/**
 * Net inventory movement (stock_in - stock_out) per bucket, zero-filled.
 */
export function buildNetMovement(
  txns: TxnInput[],
  start: Date,
  end: Date,
  granularity: TimeGranularity,
): ChartPoint[] {
  return buildStockInOutSeries(txns, start, end, granularity).map((s) => ({
    label: s.label,
    value: s.net,
  }))
}

/**
 * Count of transactions per bucket (activity frequency), zero-filled.
 */
export function buildTransactionSeries(
  txns: TxnInput[],
  start: Date,
  end: Date,
  granularity: TimeGranularity,
): ChartPoint[] {
  const buckets = buildBuckets(start, end, granularity)
  const includeYear = start.getFullYear() !== end.getFullYear()
  const index = indexByLabel(buckets)
  const values = buckets.map(() => 0)

  for (const t of txns) {
    const b = bucketStart(new Date(t.created_at), granularity)
    const i = index.get(bucketLabel(b, granularity, includeYear))
    if (i !== undefined) values[i] += 1
  }

  return buckets.map((b, i) => ({ label: b.label, value: values[i] }))
}

export function groupByCategory(rows: InventoryInput[]): ChartPoint[] {
  const map = new Map<string, number>()
  for (const r of rows) {
    const key = r.category_name || "Uncategorized"
    map.set(key, (map.get(key) ?? 0) + toNumber(r.quantity))
  }
  return [...map.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
}

export function groupBySupplier(rows: InventoryInput[]): ChartPoint[] {
  const map = new Map<string, number>()
  for (const r of rows) {
    const key = r.supplier_name || "Uncategorized"
    map.set(key, (map.get(key) ?? 0) + toNumber(r.quantity))
  }
  return [...map.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
}

export function countByStatus(products: ProductStatusInput[]): ChartPoint[] {
  const map = new Map<string, number>()
  for (const p of products) {
    const key = p.status || "unknown"
    map.set(key, (map.get(key) ?? 0) + 1)
  }
  return [...map.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
}
