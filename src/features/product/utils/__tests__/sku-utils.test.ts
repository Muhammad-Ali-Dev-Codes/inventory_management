import { describe, it, expect } from "vitest"
import {
  normalizeSkuText,
  generateSkuBase,
  buildSku,
  isSkuEmpty,
} from "../sku-utils"

describe("normalizeSkuText", () => {
  it("trims and uppercases input", () => {
    expect(normalizeSkuText("  tea-001  ")).toBe("TEA-001")
  })

  it("replaces non-alphanumeric runs with a single dash", () => {
    expect(normalizeSkuText("green tea leaf!")).toBe("GREEN-TEA-LEAF")
  })

  it("strips leading and trailing dashes", () => {
    expect(normalizeSkuText("-green tea-")).toBe("GREEN-TEA")
  })

  it("caps length at 24 characters", () => {
    expect(normalizeSkuText("A".repeat(40))).toBe("A".repeat(24))
  })

  it("returns empty string for empty input", () => {
    expect(normalizeSkuText("")).toBe("")
  })
})

describe("generateSkuBase", () => {
  it("returns normalized name", () => {
    expect(generateSkuBase("Organic Green Tea")).toBe("ORGANIC-GREEN-TEA")
  })

  it("falls back to SKU for empty names", () => {
    expect(generateSkuBase("")).toBe("SKU")
    expect(generateSkuBase("   ")).toBe("SKU")
  })
})

describe("buildSku", () => {
  it("returns base without suffix for first item", () => {
    expect(buildSku("Tea", 0)).toBe("TEA")
  })

  it("appends zero-padded suffix for subsequent items", () => {
    expect(buildSku("Tea", 1)).toBe("TEA-02")
    expect(buildSku("Tea", 12)).toBe("TEA-13")
  })
})

describe("isSkuEmpty", () => {
  it("returns true for empty or whitespace skus", () => {
    expect(isSkuEmpty("")).toBe(true)
    expect(isSkuEmpty("  ")).toBe(true)
    expect(isSkuEmpty(undefined)).toBe(true)
  })

  it("returns false for a real sku", () => {
    expect(isSkuEmpty("TEA-001")).toBe(false)
  })
})
