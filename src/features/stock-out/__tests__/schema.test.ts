import { describe, it, expect } from "vitest"
import { createStockOutSchema } from "../schemas"

describe("StockOutSchema", () => {
  it("accepts minimum valid input", () => {
    const result = createStockOutSchema.safeParse({
      product_id: "uuid-1",
      quantity: 5,
      selling_price: 19.99,
    })
    expect(result.success).toBe(true)
  })

  it("accepts full valid input with all optional fields", () => {
    const result = createStockOutSchema.safeParse({
      product_id: "uuid-1",
      quantity: 3,
      selling_price: 25.0,
      reference: "SALE-001",
      customer_name: "John Doe",
      notes: "Walk-in customer",
      sold_by: "Alice",
    })
    expect(result.success).toBe(true)
  })

  it("rejects missing product_id", () => {
    const result = createStockOutSchema.safeParse({
      quantity: 5,
      selling_price: 10,
    })
    expect(result.success).toBe(false)
  })

  it("rejects zero quantity", () => {
    const result = createStockOutSchema.safeParse({
      product_id: "uuid-1",
      quantity: 0,
      selling_price: 10,
    })
    expect(result.success).toBe(false)
  })

  it("rejects negative quantity", () => {
    const result = createStockOutSchema.safeParse({
      product_id: "uuid-1",
      quantity: -1,
      selling_price: 10,
    })
    expect(result.success).toBe(false)
  })

  it("rejects non-integer quantity", () => {
    const result = createStockOutSchema.safeParse({
      product_id: "uuid-1",
      quantity: 2.5,
      selling_price: 10,
    })
    expect(result.success).toBe(false)
  })

  it("rejects negative selling_price", () => {
    const result = createStockOutSchema.safeParse({
      product_id: "uuid-1",
      quantity: 5,
      selling_price: -1,
    })
    expect(result.success).toBe(false)
  })

  it("accepts zero selling_price", () => {
    const result = createStockOutSchema.safeParse({
      product_id: "uuid-1",
      quantity: 5,
      selling_price: 0,
    })
    expect(result.success).toBe(true)
  })

  it("rejects empty product_id", () => {
    const result = createStockOutSchema.safeParse({
      product_id: "",
      quantity: 5,
      selling_price: 10,
    })
    expect(result.success).toBe(false)
  })

  it("accepts empty optional strings", () => {
    const result = createStockOutSchema.safeParse({
      product_id: "uuid-1",
      quantity: 5,
      selling_price: 10,
      reference: "",
      customer_name: "",
      notes: "",
      sold_by: "",
    })
    expect(result.success).toBe(true)
  })

  it("accepts omitted optional fields", () => {
    const result = createStockOutSchema.safeParse({
      product_id: "uuid-1",
      quantity: 5,
      selling_price: 10,
    })
    expect(result.success).toBe(true)
  })

  it("rejects reference over 100 characters", () => {
    const result = createStockOutSchema.safeParse({
      product_id: "uuid-1",
      quantity: 5,
      selling_price: 10,
      reference: "R".repeat(101),
    })
    expect(result.success).toBe(false)
  })

  it("rejects customer_name over 200 characters", () => {
    const result = createStockOutSchema.safeParse({
      product_id: "uuid-1",
      quantity: 5,
      selling_price: 10,
      customer_name: "C".repeat(201),
    })
    expect(result.success).toBe(false)
  })

  it("rejects notes over 500 characters", () => {
    const result = createStockOutSchema.safeParse({
      product_id: "uuid-1",
      quantity: 5,
      selling_price: 10,
      notes: "N".repeat(501),
    })
    expect(result.success).toBe(false)
  })

  it("rejects sold_by over 100 characters", () => {
    const result = createStockOutSchema.safeParse({
      product_id: "uuid-1",
      quantity: 5,
      selling_price: 10,
      sold_by: "S".repeat(101),
    })
    expect(result.success).toBe(false)
  })
})
