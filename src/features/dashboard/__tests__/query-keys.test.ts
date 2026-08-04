import { describe, it, expect } from "vitest"
import { productKeys } from "@/features/product/constants"
import { supplierKeys } from "@/features/suppliers/constants"
import { stockOutKeys } from "@/features/stock-out/constants"
import { inventoryKeys } from "@/features/inventory/constants"
import { dashboardKeys } from "@/features/dashboard/constants"

describe("query key factories", () => {
  describe("productKeys", () => {
    it("generates consistent keys", () => {
      expect(productKeys.all).toEqual(["products"])
      expect(productKeys.lists()).toEqual(["products", "list"])
      expect(productKeys.details()).toEqual(["products", "detail"])
    })

    it("generates unique keys for different filters", () => {
      const filters1 = { search: "a", page: 1, pageSize: 20 }
      const filters2 = { search: "b", page: 2, pageSize: 20 }
      expect(productKeys.list(filters1)).not.toEqual(productKeys.list(filters2))
    })

    it("generates options key with storeId", () => {
      expect(productKeys.options("store-1")).toEqual(["products", "options", "store-1"])
      expect(productKeys.options("store-2")).toEqual(["products", "options", "store-2"])
    })
  })

  describe("supplierKeys", () => {
    it("generates options key with storeId", () => {
      expect(supplierKeys.options("store-1")).toEqual(["suppliers", "options", "store-1"])
    })
  })

  describe("stockOutKeys", () => {
    it("generates available key with productId", () => {
      expect(stockOutKeys.available("p1")).toEqual(["stock-out", "available", "p1"])
      expect(stockOutKeys.available("p2")).toEqual(["stock-out", "available", "p2"])
    })
  })

  describe("inventoryKeys", () => {
    it("generates consistent keys", () => {
      expect(inventoryKeys.all).toEqual(["inventory"])
      expect(inventoryKeys.lists()).toEqual(["inventory", "list"])
    })
  })

  describe("dashboardKeys", () => {
    it("generates options key", () => {
      expect(dashboardKeys.options()).toEqual(["dashboard", "options"])
    })
  })
})
