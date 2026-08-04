import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("../repositories/inventory-repo", () => ({
  inventoryRepo: {
    list: vi.fn(),
  },
}))

import { inventoryRepo } from "../repositories/inventory-repo"
import { inventoryService } from "../services/inventory-service"

interface RawRow {
  id: string
  product_id: string
  quantity: number
  updated_at: string
  product_name: string
  product_sku: string
  product_unit: string
  product_min_stock: number
  product_status: string
  product_image_url: string | null
  category_name: string | null
  supplier_name: string | null
}

function row(overrides: Partial<RawRow>): RawRow {
  return {
    id: overrides.product_id ?? "p1",
    product_id: overrides.product_id ?? "p1",
    quantity: 0,
    updated_at: "2026-01-01T00:00:00Z",
    product_name: "Product",
    product_sku: "SKU",
    product_unit: "pcs",
    product_min_stock: 5,
    product_status: "active",
    product_image_url: null,
    category_name: null,
    supplier_name: null,
    ...overrides,
  }
}

const raw = vi.mocked(inventoryRepo.list)

describe("inventoryService.list pagination", () => {
  beforeEach(() => {
    raw.mockReset()
  })

  it("uses the exact repo count when no status filter is active", async () => {
    raw.mockResolvedValue({ data: [row({ product_id: "a" })], count: 42 })

    const result = await inventoryService.list("store1", {
      status: "all",
      page: 1,
      pageSize: 10,
    })

    expect(result.count).toBe(42)
    expect(result.pageCount).toBe(5)
    expect(result.data).toHaveLength(1)
    expect(raw).toHaveBeenCalledWith(
      "store1",
      expect.objectContaining({ page: 1, pageSize: 10, status: "all" }),
    )
  })

  it("fetches all rows and computes an exact count when a status filter is active", async () => {
    const rows = [
      row({ product_id: "a", quantity: 10, product_min_stock: 5 }), // in stock
      row({ product_id: "b", quantity: 3, product_min_stock: 5 }), // low stock
      row({ product_id: "c", quantity: 0, product_min_stock: 5 }), // out of stock
      row({ product_id: "d", quantity: 4, product_min_stock: 5 }), // low stock
    ]
    raw.mockResolvedValue({ data: rows, count: rows.length })

    const result = await inventoryService.list("store1", {
      low_stock_only: true,
      page: 1,
      pageSize: 10,
    })

    expect(result.count).toBe(2)
    expect(result.pageCount).toBe(1)
    expect(result.data.map((i) => i.product_id)).toEqual(["b", "d"])
    expect(raw).toHaveBeenCalledWith(
      "store1",
      expect.objectContaining({ page: 1, pageSize: 100_000 }),
    )
  })

  it("slices to the requested page when a status filter is active", async () => {
    const rows = Array.from({ length: 25 }, (_, i) =>
      row({ product_id: `p${i}`, quantity: 1, product_min_stock: 5 }),
    )
    raw.mockResolvedValue({ data: rows, count: rows.length })

    const result = await inventoryService.list("store1", {
      low_stock_only: true,
      page: 3,
      pageSize: 10,
    })

    expect(result.count).toBe(25)
    expect(result.pageCount).toBe(3)
    expect(result.data.map((i) => i.product_id)).toEqual([
      "p20",
      "p21",
      "p22",
      "p23",
      "p24",
    ])
  })

  it("applies the low-stock boundary inclusive of min_stock", async () => {
    const rows = [
      row({ product_id: "eq", quantity: 5, product_min_stock: 5 }), // low stock (<= min)
      row({ product_id: "gt", quantity: 6, product_min_stock: 5 }), // in stock
    ]
    raw.mockResolvedValue({ data: rows, count: rows.length })

    const result = await inventoryService.list("store1", {
      low_stock_only: true,
      page: 1,
      pageSize: 10,
    })

    expect(result.data.map((i) => i.product_id)).toEqual(["eq"])
  })
})
