import { describe, it, expect } from "vitest"
import { transactionFiltersSchema } from "../schemas"

describe("transactionFiltersSchema", () => {
  it("accepts an empty filter set with defaults", () => {
    const result = transactionFiltersSchema.parse({})
    expect(result.sortBy).toBe("created_at")
    expect(result.sortOrder).toBe("desc")
    expect(result.page).toBe(1)
    expect(result.pageSize).toBe(20)
  })

  it("accepts valid filters", () => {
    const result = transactionFiltersSchema.parse({
      search: "  pepsi  ",
      type: "STOCK_IN",
      status: "completed",
      sortBy: "quantity",
      sortOrder: "asc",
      page: 3,
      pageSize: 50,
    })
    expect(result.search).toBe("pepsi")
    expect(result.type).toBe("STOCK_IN")
    expect(result.sortBy).toBe("quantity")
    expect(result.page).toBe(3)
  })

  it("rejects an unknown transaction type", () => {
    expect(() =>
      transactionFiltersSchema.parse({ type: "STOCK_EDIT" }),
    ).toThrow()
  })

  it("rejects an unknown status", () => {
    expect(() =>
      transactionFiltersSchema.parse({ status: "deleted" }),
    ).toThrow()
  })

  it("rejects a non-uuid category id", () => {
    expect(() =>
      transactionFiltersSchema.parse({ category_id: "not-a-uuid" }),
    ).toThrow()
  })

  it("rejects a zero page", () => {
    expect(() => transactionFiltersSchema.parse({ page: 0 })).toThrow()
  })

  it("rejects an oversized pageSize", () => {
    expect(() => transactionFiltersSchema.parse({ pageSize: 500 })).toThrow()
  })

  it("rejects an invalid date range value", () => {
    expect(() =>
      transactionFiltersSchema.parse({ date_from: "yesterday" }),
    ).toThrow()
  })
})
