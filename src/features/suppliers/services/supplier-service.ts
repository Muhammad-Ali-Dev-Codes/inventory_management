import { supplierRepo } from "../repositories/supplier-repo"
import { createSupplierSchema } from "../schemas"
import { parseOrThrow } from "@/shared/utils"
import type {
  Supplier,
  CreateSupplierInput,
  UpdateSupplierInput,
  SupplierFilters,
  PaginatedResult,
} from "../types"

function sanitize(input: CreateSupplierInput): CreateSupplierInput
function sanitize(input: UpdateSupplierInput): UpdateSupplierInput
function sanitize(
  input: CreateSupplierInput | UpdateSupplierInput,
): CreateSupplierInput | UpdateSupplierInput {
  const result: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(input)) {
    result[key] = value === "" ? null : value
  }
  return result as CreateSupplierInput | UpdateSupplierInput
}

export const supplierService = {
  async list(
    storeId: string,
    filters: SupplierFilters,
  ): Promise<PaginatedResult<Supplier>> {
    const { data, count } = await supplierRepo.list(storeId, filters)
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
  ): Promise<Supplier | null> {
    return supplierRepo.getById(storeId, id)
  },

  async create(
    storeId: string,
    input: CreateSupplierInput,
  ): Promise<Supplier> {
    const parsed = parseOrThrow(
      createSupplierSchema,
      input,
      "Invalid supplier details",
    )
    const duplicate = await supplierRepo.findByName(
      storeId,
      parsed.name.trim(),
    )
    if (duplicate) {
      throw new Error("A supplier with this name already exists.")
    }
    return supplierRepo.insert(storeId, sanitize(parsed))
  },

  async update(
    storeId: string,
    id: string,
    input: UpdateSupplierInput,
  ): Promise<Supplier> {
    const parsed = parseOrThrow(
      createSupplierSchema.partial(),
      input,
      "Invalid supplier details",
    )
    if (parsed.name) {
      const duplicate = await supplierRepo.findByName(
        storeId,
        parsed.name.trim(),
        id,
      )
      if (duplicate) {
        throw new Error("A supplier with this name already exists.")
      }
    }
    return supplierRepo.update(storeId, id, sanitize(parsed))
  },

  async delete(
    storeId: string,
    id: string,
  ): Promise<{ success: boolean; blocked: boolean; warning?: string }> {
    const productCount = await supplierRepo.countProducts(storeId, id)

    if (productCount > 0) {
      return {
        success: false,
        blocked: true,
        warning: `Cannot delete: ${productCount} product(s) are assigned to this supplier. Archive it instead.`,
      }
    }

    await supplierRepo.delete(storeId, id)
    return { success: true, blocked: false }
  },
}
