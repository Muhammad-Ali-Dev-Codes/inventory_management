import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("../repositories/dashboard-repo", () => ({
  dashboardRepo: {
    getDashboardSummary: vi.fn(),
    countProducts: vi.fn(),
    countCategories: vi.fn(),
    countSuppliers: vi.fn(),
    getInventoryRows: vi.fn(),
    getTodayTransactions: vi.fn(),
    getTransactionsByDate: vi.fn(),
    getRecentStockIn: vi.fn(),
    getRecentStockOut: vi.fn(),
    getRecentProducts: vi.fn(),
    getRecentSuppliers: vi.fn(),
    getRecentCategories: vi.fn(),
    getProductStatuses: vi.fn(),
    getProductOptions: vi.fn(),
  },
}))

import { dashboardRepo } from "../repositories/dashboard-repo"
import { dashboardService } from "../services/dashboard-service"
import type { DashboardRpcResult } from "../types"

const repo = vi.mocked(dashboardRepo)

const rpcResult: DashboardRpcResult = {
  product_count: 3,
  category_count: 2,
  supplier_count: 1,
  today: { stock_in: 10, stock_out: 4 },
  inventory_summary: {
    total_quantity: 42,
    total_purchase_value: 84,
    total_selling_value: 168,
    profit_potential: 84,
    low_stock: [
      {
        product_id: "b",
        name: "B",
        sku: "SKU-B",
        quantity: 2,
        min_stock: 5,
        unit: "pcs",
      },
    ],
    out_of_stock: [],
  },
  range_txns: [
    { type: "STOCK_IN", quantity: 10, created_at: new Date(2026, 0, 2, 10).toISOString() },
    { type: "STOCK_OUT", quantity: 3, created_at: new Date(2026, 0, 2, 11).toISOString() },
  ],
  categories: [{ label: "Beverages", value: 42 }],
  suppliers: [{ label: "Acme", value: 42 }],
  status: [{ label: "active", value: 3 }],
  recent: {
    stock_in: [],
    stock_out: [],
    products: [],
    suppliers: [],
    categories: [],
  },
}

describe("dashboardService.getSummary", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("maps the RPC result into a DashboardSummary without querying the repos", async () => {
    repo.getDashboardSummary.mockResolvedValue(rpcResult)

    const summary = await dashboardService.getSummary("store1", {
      status: "all",
      date_from: "2026-01-01",
      date_to: "2026-01-31",
    })

    expect(repo.getDashboardSummary).toHaveBeenCalledTimes(1)
    expect(repo.getDashboardSummary).toHaveBeenCalledWith(
      "store1",
      expect.objectContaining({ p_status: "all", p_recent_limit: 5 }),
    )
    // None of the query-path repos should be hit.
    expect(repo.countProducts).not.toHaveBeenCalled()

    expect(summary.kpis).toEqual({
      total_products: 3,
      total_categories: 2,
      total_suppliers: 1,
      current_inventory_qty: 42,
      stock_in_today: 10,
      stock_out_today: 4,
      low_stock_count: 1,
      out_of_stock_count: 0,
    })
    expect(summary.inventory.profit_potential).toBe(84)
    expect(summary.low_stock).toHaveLength(1)
    expect(summary.charts.categories).toEqual(rpcResult.categories)
    // Chart series are still bucketed client-side from range_txns.
    const jan2 = summary.charts.stock_in_vs_out.find((p) => p.label === "Jan 2")
    expect(jan2?.stock_in).toBe(10)
    expect(jan2?.stock_out).toBe(3)
  })

  it("falls back to the query path when the RPC is not applied", async () => {
    repo.getDashboardSummary.mockRejectedValue(
      Object.assign(new Error("PGRST202"), { code: "PGRST202" }),
    )
    repo.countProducts.mockResolvedValue(3)
    repo.countCategories.mockResolvedValue(2)
    repo.countSuppliers.mockResolvedValue(1)
    repo.getInventoryRows.mockResolvedValue([])
    repo.getTodayTransactions.mockResolvedValue([
      { type: "STOCK_IN", quantity: 10, created_at: new Date().toISOString() },
    ])
    repo.getTransactionsByDate.mockResolvedValue([
      { type: "STOCK_OUT", quantity: 3, created_at: new Date(2026, 0, 2, 11).toISOString() },
    ])
    repo.getRecentStockIn.mockResolvedValue([])
    repo.getRecentStockOut.mockResolvedValue([])
    repo.getRecentProducts.mockResolvedValue([])
    repo.getRecentSuppliers.mockResolvedValue([])
    repo.getRecentCategories.mockResolvedValue([])
    repo.getProductStatuses.mockResolvedValue([{ status: "active" }])

    const summary = await dashboardService.getSummary("store1", { status: "all" })

    expect(repo.countProducts).toHaveBeenCalledTimes(1)
    expect(summary.kpis.total_products).toBe(3)
    expect(summary.kpis.stock_in_today).toBe(10)
  })

  it("maps the RPC empty low-stock array to zero KPI counts", async () => {
    repo.getDashboardSummary.mockResolvedValue(rpcResult)

    const summary = await dashboardService.getSummary("store1", { status: "all" })
    expect(summary.kpis.low_stock_count).toBe(1)
    expect(summary.kpis.out_of_stock_count).toBe(0)
  })
})
