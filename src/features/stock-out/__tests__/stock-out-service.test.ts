import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("../repositories/stock-out-repo", () => ({
  stockOutRepo: {
    list: vi.fn(),
    getById: vi.fn(),
    getProductStock: vi.fn(),
    recordMovement: vi.fn(),
  },
}))

import { stockOutRepo } from "../repositories/stock-out-repo"
import { stockOutService } from "../services/stock-out-service"

const repo = vi.mocked(stockOutRepo)

describe("stockOutService.create", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("delegates to recordMovement with sanitized STOCK_OUT payload", async () => {
    const transaction = { id: "t1", quantity: 2 }
    repo.recordMovement.mockResolvedValue({
      transaction: transaction as never,
      quantity: 8,
    })

    const result = await stockOutService.create("store1", {
      product_id: "p1",
      quantity: 2,
      selling_price: 19.99,
      reference: undefined,
      customer_name: undefined,
      notes: undefined,
      sold_by: "Alice",
    })

    expect(repo.recordMovement).toHaveBeenCalledWith({
      store_id: "store1",
      product_id: "p1",
      type: "STOCK_OUT",
      quantity: 2,
      selling_price: 19.99,
      reference: undefined,
      customer_name: undefined,
      notes: undefined,
      sold_by: "Alice",
    })
    expect(result.current_quantity).toBe(8)
    expect(result.transaction).toEqual(transaction)
  })

  it("surfaces RPC errors as user-facing messages", async () => {
    repo.recordMovement.mockRejectedValue(new Error("Insufficient stock"))

      await expect(
        stockOutService.create("store1", {
          product_id: "p1",
          quantity: 999,
          selling_price: 10,
          reference: undefined,
          customer_name: undefined,
          notes: undefined,
          sold_by: undefined,
        }),
      ).rejects.toThrow("Insufficient stock")
  })
})

describe("stockOutService.getAvailableStock", () => {
  it("returns the repo stock level", async () => {
    repo.getProductStock.mockResolvedValue(42)
    await expect(stockOutService.getAvailableStock("p1")).resolves.toBe(42)
  })
})
