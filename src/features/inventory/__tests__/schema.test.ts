import { describe, it, expect } from "vitest"
import { inventoryFiltersSchema } from "../schemas"

describe("inventoryFiltersSchema", () => {
  it("accepts valid filters", () => {
    const result = inventoryFiltersSchema.safeParse({
      search: "tea",
      status: "low_stock",
      sort_by: "quantity",
      sort_order: "desc",
      page: 1,
      pageSize: 20,
    })
    expect(result.success).toBe(true)
  })

  it("accepts default filters", () => {
    const result = inventoryFiltersSchema.safeParse({
      page: 1,
      pageSize: 20,
    })
    expect(result.success).toBe(true)
  })

  it("rejects page less than 1", () => {
    const result = inventoryFiltersSchema.safeParse({ page: 0, pageSize: 20 })
    expect(result.success).toBe(false)
  })

  it("rejects pageSize greater than 100", () => {
    const result = inventoryFiltersSchema.safeParse({ page: 1, pageSize: 101 })
    expect(result.success).toBe(false)
  })

  it("rejects invalid status value", () => {
    const result = inventoryFiltersSchema.safeParse({
      page: 1,
      pageSize: 20,
      status: "invalid_status",
    })
    expect(result.success).toBe(false)
  })
})
