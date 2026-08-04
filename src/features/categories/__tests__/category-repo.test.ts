import { describe, it, expect, vi, beforeEach } from "vitest"

const { mockListCategories, mockInsertCategory, mockCountCategoryProducts } = vi.hoisted(() => ({
  mockListCategories: vi.fn(),
  mockInsertCategory: vi.fn(),
  mockCountCategoryProducts: vi.fn(),
}))

vi.mock("@/shared/offline", () => ({
  offlineManager: {
    listCategories: mockListCategories,
    getCategory: vi.fn(),
    insertCategory: mockInsertCategory,
    updateCategory: vi.fn(),
    deleteCategory: vi.fn(),
    countCategoryProducts: mockCountCategoryProducts,
  },
}))

import { categoryRepo } from "../repositories/category-repo"

describe("categoryRepo", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe("list", () => {
    it("delegates to offlineManager.listCategories", async () => {
      mockListCategories.mockResolvedValue({ data: [], count: 0 })

      await categoryRepo.list("store-1", {
        search: "",
        status: "all",
        page: 1,
        pageSize: 20,
      })

      expect(mockListCategories).toHaveBeenCalledWith("store-1", {
        search: "",
        status: "all",
        page: 1,
        pageSize: 20,
      })
    })

    it("returns mapped data from offlineManager", async () => {
      mockListCategories.mockResolvedValue({
        data: [
          {
            id: "c1",
            store_id: "s1",
            name: "Drinks",
            description: null,
            status: "active",
            display_order: 0,
            product_count: 3,
            created_at: "2026-01-01",
            updated_at: "2026-01-01",
          },
        ],
        count: 1,
      })

      const result = await categoryRepo.list("s1", {
        search: "",
        status: "all",
        page: 1,
        pageSize: 20,
      })

      expect(result.data[0].product_count).toBe(3)
      expect(result.count).toBe(1)
    })
  })

  describe("insert", () => {
    it("delegates to offlineManager.insertCategory", async () => {
      mockInsertCategory.mockResolvedValue({
        id: "c1",
        store_id: "s1",
        name: "New",
        description: null,
        status: "active",
        display_order: 0,
        product_count: 0,
        created_at: "2026-01-01",
        updated_at: "2026-01-01",
      })

      const result = await categoryRepo.insert("s1", {
        name: "New",
        display_order: 0,
      })

      expect(mockInsertCategory).toHaveBeenCalledWith("s1", {
        name: "New",
        display_order: 0,
      })
      expect(result.product_count).toBe(0)
    })
  })
})
