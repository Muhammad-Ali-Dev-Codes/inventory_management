import { describe, it, expect } from "vitest"
import {
  buildNetMovement,
  buildStockInOutSeries,
  buildTransactionSeries,
  classifyStockLevels,
  computeInventorySummary,
  computeTodayStats,
  countByStatus,
  groupByCategory,
  groupBySupplier,
} from "../utils/aggregate"
import type { InventoryInput, TxnInput } from "../utils/aggregate"

function txn(
  type: string,
  quantity: number,
  created_at: string,
): TxnInput {
  return { type, quantity, created_at }
}

// Local-midnight dates so bucketing is timezone-agnostic in tests.
function d(year: number, month: number, day: number, hour = 0, minute = 0): string {
  return new Date(year, month - 1, day, hour, minute).toISOString()
}

function inv(overrides: Partial<InventoryInput>): InventoryInput {
  return {
    product_id: "p1",
    name: "Product",
    sku: "SKU-1",
    quantity: 0,
    min_stock: 5,
    purchase_price: 2,
    selling_price: 4,
    status: "active",
    unit: "pcs",
    category_name: "Beverages",
    supplier_name: "Acme",
    ...overrides,
  }
}

describe("computeInventorySummary", () => {
  it("sums quantity and values, computes profit potential", () => {
    const rows = [
      inv({ quantity: 10, purchase_price: 2, selling_price: 4 }),
      inv({ product_id: "p2", quantity: 5, purchase_price: 3, selling_price: 6 }),
    ]
    const s = computeInventorySummary(rows)
    expect(s.total_quantity).toBe(15)
    expect(s.total_purchase_value).toBe(20 + 15) // 10*2 + 5*3
    expect(s.total_selling_value).toBe(40 + 30) // 10*4 + 5*6
    expect(s.profit_potential).toBe(70 - 35)
  })

  it("treats missing prices as 0", () => {
    const s = computeInventorySummary([inv({ quantity: 3, purchase_price: null, selling_price: null })])
    expect(s.total_purchase_value).toBe(0)
    expect(s.total_selling_value).toBe(0)
    expect(s.profit_potential).toBe(0)
  })
})

describe("classifyStockLevels", () => {
  it("classifies out of stock (qty 0), low stock (0 < qty <= min), healthy", () => {
    const { low_stock, out_of_stock } = classifyStockLevels([
      inv({ product_id: "a", quantity: 0, min_stock: 5 }),
      inv({ product_id: "b", quantity: 3, min_stock: 5 }),
      inv({ product_id: "c", quantity: 5, min_stock: 5 }),
      inv({ product_id: "d", quantity: 8, min_stock: 5 }),
    ])
    expect(out_of_stock.map((i) => i.product_id)).toEqual(["a"])
    expect(low_stock.map((i) => i.product_id)).toEqual(["b", "c"])
  })

  it("excludes archived products from alerts", () => {
    const { low_stock, out_of_stock } = classifyStockLevels([
      inv({ product_id: "a", quantity: 0, status: "archived" }),
      inv({ product_id: "b", quantity: 2, min_stock: 5, status: "archived" }),
    ])
    expect(low_stock).toHaveLength(0)
    expect(out_of_stock).toHaveLength(0)
  })

  it("sorts low stock ascending by quantity", () => {
    const { low_stock } = classifyStockLevels([
      inv({ product_id: "a", quantity: 4 }),
      inv({ product_id: "b", quantity: 1 }),
      inv({ product_id: "c", quantity: 2 }),
    ])
    expect(low_stock.map((i) => i.product_id)).toEqual(["b", "c", "a"])
  })
})

describe("computeTodayStats", () => {
  it("sums quantities by type", () => {
    const stats = computeTodayStats([
      txn("STOCK_IN", 10, "2026-01-01T00:00:00Z"),
      txn("STOCK_IN", 5, "2026-01-01T00:00:00Z"),
      txn("STOCK_OUT", 3, "2026-01-01T00:00:00Z"),
      txn("ADJUSTMENT", 7, "2026-01-01T00:00:00Z"),
    ])
    expect(stats.stock_in_today).toBe(15)
    expect(stats.stock_out_today).toBe(3)
  })
})

describe("buildStockInOutSeries", () => {
  const start = new Date(d(2026, 1, 1))
  const end = new Date(d(2026, 1, 3, 23, 59))

  it("zero-fills every day in range", () => {
    const series = buildStockInOutSeries([], start, end, "day")
    expect(series).toHaveLength(3)
    expect(series.every((p) => p.stock_in === 0 && p.stock_out === 0)).toBe(true)
  })

  it("aggregates quantities per day and computes net", () => {
    const series = buildStockInOutSeries(
      [
        txn("STOCK_IN", 10, d(2026, 1, 2, 12)),
        txn("STOCK_IN", 4, d(2026, 1, 2, 13)),
        txn("STOCK_OUT", 3, d(2026, 1, 2, 14)),
      ],
      start,
      end,
      "day",
    )
    const jan2 = series[1]
    expect(jan2.stock_in).toBe(14)
    expect(jan2.stock_out).toBe(3)
    expect(jan2.net).toBe(11)
  })
})

describe("buildNetMovement", () => {
  it("maps to net value", () => {
    const start = new Date(d(2026, 1, 1))
    const end = new Date(d(2026, 1, 1, 23, 59))
    const points = buildNetMovement(
      [
        txn("STOCK_IN", 8, d(2026, 1, 1, 10)),
        txn("STOCK_OUT", 2, d(2026, 1, 1, 11)),
      ],
      start,
      end,
      "day",
    )
    expect(points[0].value).toBe(6)
  })
})

describe("buildTransactionSeries", () => {
  it("counts transactions per bucket", () => {
    const start = new Date(d(2026, 1, 1))
    const end = new Date(d(2026, 1, 2, 23, 59))
    const series = buildTransactionSeries(
      [
        txn("STOCK_IN", 1, d(2026, 1, 1, 8)),
        txn("STOCK_OUT", 1, d(2026, 1, 1, 9)),
        txn("STOCK_IN", 1, d(2026, 1, 2, 8)),
      ],
      start,
      end,
      "day",
    )
    expect(series[0].value).toBe(2)
    expect(series[1].value).toBe(1)
  })
})

describe("multi-year bucketing", () => {
  const start = new Date(d(2025, 12, 30))
  const end = new Date(d(2026, 12, 31, 23, 59))

  it("does not collide same-month labels across years", () => {
    const series = buildStockInOutSeries(
      [
        txn("STOCK_IN", 5, d(2025, 12, 31, 10)),
        txn("STOCK_IN", 7, d(2026, 12, 31, 10)),
      ],
      start,
      end,
      "month",
    )
    const dec25 = series.find((p) => p.label === "Dec 2025")
    const dec26 = series.find((p) => p.label === "Dec 2026")
    expect(dec25?.stock_in).toBe(5)
    expect(dec26?.stock_in).toBe(7)
  })

  it("disambiguates day buckets with the year when the range spans years", () => {
    const series = buildTransactionSeries(
      [
        txn("STOCK_IN", 1, d(2025, 12, 31, 8)),
        txn("STOCK_IN", 1, d(2026, 12, 31, 8)),
      ],
      start,
      end,
      "day",
    )
    expect(series.some((p) => p.label === "Dec 31, 2025" && p.value === 1)).toBe(true)
    expect(series.some((p) => p.label === "Dec 31, 2026" && p.value === 1)).toBe(true)
  })
})

describe("groupByCategory / groupBySupplier", () => {
  it("groups inventory quantity by category, defaults uncategorized", () => {
    const points = groupByCategory([
      inv({ quantity: 3, category_name: "Beverages" }),
      inv({ quantity: 2, category_name: "Beverages" }),
      inv({ product_id: "x", quantity: 4, category_name: null }),
    ])
    expect(points.find((p) => p.label === "Beverages")?.value).toBe(5)
    expect(points.find((p) => p.label === "Uncategorized")?.value).toBe(4)
  })

  it("groups by supplier", () => {
    const points = groupBySupplier([
      inv({ quantity: 3, supplier_name: "Acme" }),
      inv({ quantity: 2, supplier_name: "Beta" }),
    ])
    expect(points.find((p) => p.label === "Acme")?.value).toBe(3)
    expect(points.find((p) => p.label === "Beta")?.value).toBe(2)
  })
})

describe("countByStatus", () => {
  it("counts products by status", () => {
    const points = countByStatus([
      { status: "active" },
      { status: "active" },
      { status: "archived" },
    ])
    expect(points.find((p) => p.label === "active")?.value).toBe(2)
    expect(points.find((p) => p.label === "archived")?.value).toBe(1)
  })
})
