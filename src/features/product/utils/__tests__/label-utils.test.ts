import { describe, it, expect } from "vitest"
import { getLabelValue, getQrValue, getLabelFileName } from "../label-utils"

const baseProduct = {
  sku: "TEA-001",
  name: "Organic Green Tea",
}

describe("getLabelValue", () => {
  it("prefers barcode over sku", () => {
    expect(getLabelValue({ ...baseProduct, barcode: "8901234567890" })).toBe(
      "8901234567890",
    )
  })

  it("falls back to sku when barcode is blank", () => {
    expect(getLabelValue({ ...baseProduct, barcode: null })).toBe("TEA-001")
    expect(getLabelValue({ ...baseProduct, barcode: "  " })).toBe("TEA-001")
  })
})

describe("getQrValue", () => {
  it("prefers qr_code over sku", () => {
    expect(getQrValue({ ...baseProduct, qr_code: "https://inv.prod/tea" })).toBe(
      "https://inv.prod/tea",
    )
  })

  it("falls back to sku when qr_code is blank", () => {
    expect(getQrValue({ ...baseProduct, qr_code: null })).toBe("TEA-001")
    expect(getQrValue({ ...baseProduct, qr_code: "  " })).toBe("TEA-001")
  })
})

describe("getLabelFileName", () => {
  it("slugs sku for the file base", () => {
    expect(getLabelFileName(baseProduct, "barcode")).toBe("TEA-001-barcode")
  })

  it("slugs the product name when no sku", () => {
    expect(getLabelFileName({ sku: "", name: "Organic Green Tea" }, "qrcode")).toBe(
      "Organic-Green-Tea-qrcode",
    )
  })

  it("falls back to product base name", () => {
    expect(
      getLabelFileName({ sku: "", name: "" }, "barcode"),
    ).toBe("product-barcode")
  })
})
