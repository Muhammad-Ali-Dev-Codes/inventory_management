import { categoryRepo } from "../repositories/category-repo"
import { createCategorySchema } from "../schemas"
import { parseOrThrow } from "@/shared/utils"
import type {
  Category,
  CreateCategoryInput,
  UpdateCategoryInput,
  CategoryFilters,
  PaginatedResult,
} from "../types"

function sanitize(input: CreateCategoryInput): CreateCategoryInput
function sanitize(input: UpdateCategoryInput): UpdateCategoryInput
function sanitize(
  input: CreateCategoryInput | UpdateCategoryInput,
): CreateCategoryInput | UpdateCategoryInput {
  const result: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(input)) {
    result[key] = value === "" ? null : value
  }
  return result as CreateCategoryInput | UpdateCategoryInput
}

export const categoryService = {
  async list(
    storeId: string,
    filters: CategoryFilters,
  ): Promise<PaginatedResult<Category>> {
    const { data, count } = await categoryRepo.list(storeId, filters)
    return {
      data,
      count,
      page: filters.page,
      pageSize: filters.pageSize,
      pageCount: Math.ceil(count / filters.pageSize),
    }
  },

  async getById(
    storeId: string,
    id: string,
  ): Promise<Category | null> {
    return categoryRepo.getById(storeId, id)
  },

  async create(
    storeId: string,
    input: CreateCategoryInput,
  ): Promise<Category> {
    const parsed = parseOrThrow(
      createCategorySchema,
      input,
      "Invalid category details",
    )
    return categoryRepo.insert(storeId, sanitize(parsed))
  },

  async update(
    storeId: string,
    id: string,
    input: UpdateCategoryInput,
  ): Promise<Category> {
    const parsed = parseOrThrow(
      createCategorySchema.partial(),
      input,
      "Invalid category details",
    )
    return categoryRepo.update(storeId, id, sanitize(parsed))
  },

  async delete(
    storeId: string,
    id: string,
  ): Promise<{ success: boolean; blocked: boolean; warning?: string }> {
    const productCount = await categoryRepo.countProducts(storeId, id)

    if (productCount > 0) {
      return {
        success: false,
        blocked: true,
        warning: `Cannot delete: ${productCount} product(s) are assigned to this category. Archive it instead.`,
      }
    }

    await categoryRepo.delete(storeId, id)
    return { success: true, blocked: false }
  },
}
