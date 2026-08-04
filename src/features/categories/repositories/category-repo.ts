import { offlineManager } from "@/shared/offline"
import type { Category, CreateCategoryInput, UpdateCategoryInput, CategoryFilters } from "../types"

export const categoryRepo = {
  async list(
    storeId: string,
    filters: CategoryFilters,
  ): Promise<{ data: Category[]; count: number }> {
    return offlineManager.listCategories(storeId, filters)
  },

  async getById(storeId: string, id: string): Promise<Category | null> {
    return offlineManager.getCategory(storeId, id)
  },

  async insert(
    storeId: string,
    input: CreateCategoryInput,
  ): Promise<Category> {
    return offlineManager.insertCategory(storeId, input as unknown as Record<string, unknown>)
  },

  async update(
    storeId: string,
    id: string,
    input: UpdateCategoryInput,
  ): Promise<Category> {
    return offlineManager.updateCategory(storeId, id, input as unknown as Record<string, unknown>)
  },

  async delete(storeId: string, id: string): Promise<void> {
    return offlineManager.deleteCategory(storeId, id)
  },

  async countProducts(storeId: string, categoryId: string): Promise<number> {
    return offlineManager.countCategoryProducts(storeId, categoryId)
  },
}
