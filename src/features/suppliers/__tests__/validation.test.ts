import { describe, it, expect } from "vitest"
import { createSupplierSchema } from "../schemas"

describe("createSupplierSchema", () => {
  it("accepts valid input with all fields", () => {
    const result = createSupplierSchema.safeParse({
      name: "Coca-Cola Distributors",
      contact_name: "John Smith",
      email: "john@coca-cola.com",
      phone: "+1 555-0123",
      address: "123 Main St, Atlanta, GA",
    })
    expect(result.success).toBe(true)
  })

  it("accepts input with only name (optional fields empty)", () => {
    const result = createSupplierSchema.safeParse({
      name: "Pepsi Co",
      contact_name: "",
      email: "",
      phone: "",
      address: "",
    })
    expect(result.success).toBe(true)
  })

  it("rejects empty name", () => {
    const result = createSupplierSchema.safeParse({
      name: "",
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].path).toContain("name")
    }
  })

  it("rejects name exceeding 200 characters", () => {
    const result = createSupplierSchema.safeParse({
      name: "A".repeat(201),
    })
    expect(result.success).toBe(false)
  })

  it("rejects invalid email", () => {
    const result = createSupplierSchema.safeParse({
      name: "Test Supplier",
      email: "not-an-email",
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].path).toContain("email")
    }
  })

  it("accepts missing optional fields (undefined)", () => {
    const result = createSupplierSchema.safeParse({
      name: "Test Supplier",
    })
    expect(result.success).toBe(true)
  })
})
