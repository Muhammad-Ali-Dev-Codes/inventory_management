import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("../repositories/product-repo", () => ({
  productRepo: {
    skuExists: vi.fn(),
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    archive: vi.fn(),
    hasCurrentStock: vi.fn(),
    findBySku: vi.fn(),
    findByBarcode: vi.fn(),
    findByQrCode: vi.fn(),
    list: vi.fn(),
    getById: vi.fn(),
  },
}))

import { productRepo } from "../repositories/product-repo"
import { productService } from "../services/product-service"

const repo = vi.mocked(productRepo)

describe("productService.generateUniqueSku", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("returns the base sku when it is not taken", async () => {
    repo.skuExists.mockResolvedValue(false)

    const sku = await productService.generateUniqueSku("store1", "Green Tea")

    expect(sku).toBe("GREEN-TEA")
    expect(repo.skuExists).toHaveBeenCalledWith("store1", "GREEN-TEA")
  })

  it("appends a numeric suffix when the base sku is taken", async () => {
    repo.skuExists.mockImplementation(async (_storeId, sku) => {
      return sku === "GREEN-TEA" || sku === "GREEN-TEA-02"
    })

    const sku = await productService.generateUniqueSku("store1", "Green Tea")

    expect(sku).toBe("GREEN-TEA-03")
  })
})

describe("productService.delete", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("blocks deletion when the product still has stock", async () => {
    repo.hasCurrentStock.mockResolvedValue(true)

    const result = await productService.delete("store1", "p1")

    expect(result.success).toBe(false)
    expect(result.blocked).toBe(true)
    expect(repo.delete).not.toHaveBeenCalled()
  })

  it("deletes when there is no current stock", async () => {
    repo.hasCurrentStock.mockResolvedValue(false)
    repo.delete.mockResolvedValue(undefined)

    const result = await productService.delete("store1", "p1")

    expect(result.success).toBe(true)
    expect(repo.delete).toHaveBeenCalledWith("store1", "p1")
  })
})

describe("productService.create", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("auto-fills sku, barcode, and qr_code when omitted", async () => {
    repo.skuExists.mockResolvedValue(false)
    repo.insert.mockResolvedValue({
      id: "p1",
      store_id: "store1",
      name: "Widget",
      sku: "WIDGET",
      barcode: "WIDGET",
      qr_code: "WIDGET",
      category_id: "c1",
      supplier_id: "s1",
      purchase_price: 10,
      selling_price: 15,
      unit: "pcs",
      min_stock: 5,
      status: "active",
      description: null,
      image_url: null,
      created_at: "",
      updated_at: "",
    })

    await productService.create("store1", {
      name: "Widget",
      sku: "",
      category_id: "c1",
      supplier_id: "s1",
      purchase_price: 10,
      selling_price: 15,
      unit: "pcs",
      min_stock: 5,
    })

    expect(repo.insert).toHaveBeenCalledWith(
      "store1",
      expect.objectContaining({
        sku: "WIDGET",
        barcode: "WIDGET",
        qr_code: "WIDGET",
      }),
    )
  })
})

describe("productService.isSkuTaken", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("returns false when no product matches", async () => {
    repo.findBySku.mockResolvedValue(null)
    expect(await productService.isSkuTaken("store1", "ABC")).toBe(false)
  })

  it("returns false when the match is the excluded product", async () => {
    repo.findBySku.mockResolvedValue({
      id: "p1",
    } as never)
    expect(await productService.isSkuTaken("store1", "ABC", "p1")).toBe(false)
  })

  it("returns true when another product owns the sku", async () => {
    repo.findBySku.mockResolvedValue({
      id: "p2",
    } as never)
    expect(await productService.isSkuTaken("store1", "ABC", "p1")).toBe(true)
  })
})
