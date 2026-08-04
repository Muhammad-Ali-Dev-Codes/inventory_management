import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("../repositories/stock-in-repo", () => ({
  stockInRepo: {
    list: vi.fn(),
    getById: vi.fn(),
    recordMovement: vi.fn(),
  },
}))

import { stockInRepo } from "../repositories/stock-in-repo"
import { stockInService } from "../services/stock-in-service"

const repo = vi.mocked(stockInRepo)

describe("stockInService.create", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("delegates to recordMovement with STOCK_IN payload", async () => {
    const transaction = { id: "t1", quantity: 10 }
    repo.recordMovement.mockResolvedValue({
      transaction: transaction as never,
      quantity: 25,
    })

    const result = await stockInService.create("store1", {
      product_id: "p1",
      quantity: 10,
      unit_cost: 5.5,
      supplier_id: "s1",
      invoice_number: "INV-1",
      received_by: "Bob",
      transaction_date: "2026-01-15T10:00:00.000Z",
      reference: undefined,
      notes: undefined,
    })

    expect(repo.recordMovement).toHaveBeenCalledWith(
      expect.objectContaining({
        store_id: "store1",
        product_id: "p1",
        type: "STOCK_IN",
        quantity: 10,
        unit_cost: 5.5,
      }),
    )
    expect(result.new_quantity).toBe(25)
  })

  it("converts empty strings to null before insert", async () => {
    repo.recordMovement.mockResolvedValue({
      transaction: {} as never,
      quantity: 1,
    })

    await stockInService.create("store1", {
      product_id: "p1",
      quantity: 1,
      unit_cost: 1,
      supplier_id: "s1",
      invoice_number: "",
      received_by: "",
      transaction_date: "2026-01-15T10:00:00.000Z",
      reference: "",
      notes: "",
    })

    expect(repo.recordMovement).toHaveBeenCalledWith(
      expect.objectContaining({
        invoice_number: undefined,
        received_by: undefined,
        reference: undefined,
        notes: undefined,
      }),
    )
  })
})
