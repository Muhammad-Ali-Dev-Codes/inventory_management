import { describe, it, expect } from "vitest"
import { createStockInSchema } from "../schemas"

describe("StockInSchema", () => {
  it("accepts minimum valid input", () => {
    const result = createStockInSchema.safeParse({
      product_id: "uuid-1",
      supplier_id: "uuid-2",
      quantity: 10,
      unit_cost: 5.99,
    })
    expect(result.success).toBe(true)
  })

  it("accepts full valid input with all optional fields", () => {
    const result = createStockInSchema.safeParse({
      product_id: "uuid-1",
      supplier_id: "uuid-2",
      quantity: 25,
      unit_cost: 12.5,
      reference: "PO-12345",
      invoice_number: "INV-001",
      notes: "Rush order",
      received_by: "John",
      transaction_date: "2026-07-30",
    })
    expect(result.success).toBe(true)
  })

  it("rejects missing product_id", () => {
    const result = createStockInSchema.safeParse({
      supplier_id: "uuid-2",
      quantity: 10,
      unit_cost: 5,
    })
    expect(result.success).toBe(false)
  })

  it("rejects missing supplier_id", () => {
    const result = createStockInSchema.safeParse({
      product_id: "uuid-1",
      quantity: 10,
      unit_cost: 5,
    })
    expect(result.success).toBe(false)
  })

  it("rejects zero quantity", () => {
    const result = createStockInSchema.safeParse({
      product_id: "uuid-1",
      supplier_id: "uuid-2",
      quantity: 0,
      unit_cost: 5,
    })
    expect(result.success).toBe(false)
  })

  it("rejects negative quantity", () => {
    const result = createStockInSchema.safeParse({
      product_id: "uuid-1",
      supplier_id: "uuid-2",
      quantity: -1,
      unit_cost: 5,
    })
    expect(result.success).toBe(false)
  })

  it("rejects non-integer quantity", () => {
    const result = createStockInSchema.safeParse({
      product_id: "uuid-1",
      supplier_id: "uuid-2",
      quantity: 2.5,
      unit_cost: 5,
    })
    expect(result.success).toBe(false)
  })

  it("rejects negative unit_cost", () => {
    const result = createStockInSchema.safeParse({
      product_id: "uuid-1",
      supplier_id: "uuid-2",
      quantity: 10,
      unit_cost: -1,
    })
    expect(result.success).toBe(false)
  })

  it("accepts zero unit_cost", () => {
    const result = createStockInSchema.safeParse({
      product_id: "uuid-1",
      supplier_id: "uuid-2",
      quantity: 10,
      unit_cost: 0,
    })
    expect(result.success).toBe(true)
  })

  it("rejects empty product_id string", () => {
    const result = createStockInSchema.safeParse({
      product_id: "",
      supplier_id: "uuid-2",
      quantity: 10,
      unit_cost: 5,
    })
    expect(result.success).toBe(false)
  })

  it("rejects empty supplier_id string", () => {
    const result = createStockInSchema.safeParse({
      product_id: "uuid-1",
      supplier_id: "",
      quantity: 10,
      unit_cost: 5,
    })
    expect(result.success).toBe(false)
  })

  it("accepts empty optional strings when omitted", () => {
    const result = createStockInSchema.safeParse({
      product_id: "uuid-1",
      supplier_id: "uuid-2",
      quantity: 10,
      unit_cost: 5,
    })
    expect(result.success).toBe(true)
  })

  it("accepts empty strings for optional fields", () => {
    const result = createStockInSchema.safeParse({
      product_id: "uuid-1",
      supplier_id: "uuid-2",
      quantity: 10,
      unit_cost: 5,
      reference: "",
      invoice_number: "",
      notes: "",
      received_by: "",
      transaction_date: "",
    })
    expect(result.success).toBe(true)
  })

  it("rejects reference over 100 characters", () => {
    const result = createStockInSchema.safeParse({
      product_id: "uuid-1",
      supplier_id: "uuid-2",
      quantity: 10,
      unit_cost: 5,
      reference: "A".repeat(101),
    })
    expect(result.success).toBe(false)
  })

  it("rejects notes over 500 characters", () => {
    const result = createStockInSchema.safeParse({
      product_id: "uuid-1",
      supplier_id: "uuid-2",
      quantity: 10,
      unit_cost: 5,
      notes: "A".repeat(501),
    })
    expect(result.success).toBe(false)
  })

  it("rejects invoice_number over 100 characters", () => {
    const result = createStockInSchema.safeParse({
      product_id: "uuid-1",
      supplier_id: "uuid-2",
      quantity: 10,
      unit_cost: 5,
      invoice_number: "I".repeat(101),
    })
    expect(result.success).toBe(false)
  })
})
