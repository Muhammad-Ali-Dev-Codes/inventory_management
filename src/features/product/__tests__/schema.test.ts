import { describe, it, expect } from "vitest"
import { createProductSchema } from "../schemas"

describe("createProductSchema", () => {
  const validInput = {
    name: "Organic Green Tea",
    sku: "TEA-001",
    barcode: "8901234567890",
    qr_code: "https://inv.prod/tea-001",
    supplier_id: "sup-1",
    category_id: "cat-1",
    purchase_price: 2.5,
    selling_price: 5.99,
    unit: "pcs",
    min_stock: 10,
    description: "Premium green tea leaves",
    image_url: "https://example.com/tea.jpg",
  }

  it("accepts valid input with all fields", () => {
    const result = createProductSchema.safeParse(validInput)
    expect(result.success).toBe(true)
  })

  it("accepts input with only required fields", () => {
    const result = createProductSchema.safeParse({
      name: "Green Tea",
      sku: "TEA-002",
      supplier_id: "sup-1",
      category_id: "cat-1",
      purchase_price: 2.5,
      selling_price: 5.99,
      unit: "pcs",
    })
    expect(result.success).toBe(true)
  })

  it("accepts empty strings for optional fields", () => {
    const result = createProductSchema.safeParse({
      name: "Tea",
      sku: "TEA-003",
      supplier_id: "sup-1",
      category_id: "cat-1",
      purchase_price: 1,
      selling_price: 2,
      unit: "pcs",
      barcode: "",
      qr_code: "",
      description: "",
      image_url: "",
    })
    expect(result.success).toBe(true)
  })

  it("accepts equal purchase and selling price", () => {
    const result = createProductSchema.safeParse({
      ...validInput,
      purchase_price: 5,
      selling_price: 5,
    })
    expect(result.success).toBe(true)
  })

  it("rejects empty name", () => {
    const result = createProductSchema.safeParse({
      ...validInput,
      name: "",
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].path).toContain("name")
    }
  })

  it("accepts empty SKU (auto-generated at service layer)", () => {
    const result = createProductSchema.safeParse({
      ...validInput,
      sku: "",
    })
    expect(result.success).toBe(true)
  })

  it("rejects empty category_id", () => {
    const result = createProductSchema.safeParse({
      ...validInput,
      category_id: "",
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].path).toContain("category_id")
    }
  })

  it("rejects empty supplier_id", () => {
    const result = createProductSchema.safeParse({
      ...validInput,
      supplier_id: "",
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].path).toContain("supplier_id")
    }
  })

  it("rejects selling price lower than purchase price", () => {
    const result = createProductSchema.safeParse({
      ...validInput,
      purchase_price: 10,
      selling_price: 5,
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].path).toContain("selling_price")
    }
  })

  it("rejects negative purchase price", () => {
    const result = createProductSchema.safeParse({
      ...validInput,
      purchase_price: -1,
    })
    expect(result.success).toBe(false)
  })

  it("rejects negative selling price", () => {
    const result = createProductSchema.safeParse({
      ...validInput,
      selling_price: -1,
    })
    expect(result.success).toBe(false)
  })

  it("rejects invalid unit", () => {
    const result = createProductSchema.safeParse({
      ...validInput,
      unit: "bottle",
    })
    expect(result.success).toBe(false)
  })

  it("rejects negative minimum stock", () => {
    const result = createProductSchema.safeParse({
      ...validInput,
      min_stock: -1,
    })
    expect(result.success).toBe(false)
  })

  it("rejects name exceeding 200 characters", () => {
    const result = createProductSchema.safeParse({
      ...validInput,
      name: "A".repeat(201),
    })
    expect(result.success).toBe(false)
  })

  it("rejects SKU exceeding 50 characters", () => {
    const result = createProductSchema.safeParse({
      ...validInput,
      sku: "S".repeat(51),
    })
    expect(result.success).toBe(false)
  })

  it("rejects description exceeding 2000 characters", () => {
    const result = createProductSchema.safeParse({
      ...validInput,
      description: "D".repeat(2001),
    })
    expect(result.success).toBe(false)
  })
})
