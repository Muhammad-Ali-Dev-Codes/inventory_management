import { describe, it, expect } from "vitest"
import { createCategorySchema } from "../schemas"

describe("createCategorySchema", () => {
  it("accepts valid input with all fields", () => {
    const result = createCategorySchema.safeParse({
      name: "Beverages",
      description: "Carbonated drinks, juices, water",
      display_order: 1,
    })
    expect(result.success).toBe(true)
  })

  it("accepts input with only name", () => {
    const result = createCategorySchema.safeParse({
      name: "Snacks",
      description: "",
      display_order: 0,
    })
    expect(result.success).toBe(true)
  })

  it("rejects empty name", () => {
    const result = createCategorySchema.safeParse({
      name: "",
      display_order: 0,
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].path).toContain("name")
    }
  })

  it("rejects name exceeding 100 characters", () => {
    const result = createCategorySchema.safeParse({
      name: "A".repeat(101),
      display_order: 0,
    })
    expect(result.success).toBe(false)
  })

  it("rejects negative display_order", () => {
    const result = createCategorySchema.safeParse({
      name: "Test",
      display_order: -1,
    })
    expect(result.success).toBe(false)
  })

  it("rejects non-integer display_order", () => {
    const result = createCategorySchema.safeParse({
      name: "Test",
      display_order: 1.5,
    })
    expect(result.success).toBe(false)
  })
})
