import { productRepo } from "../repositories/product-repo"
import { generateSkuBase } from "../utils/sku-utils"
import { parseOrThrow } from "@/shared/utils"
import { createProductSchema, updateProductSchema } from "../schemas"
import type {
  Product,
  ProductWithRelations,
  CreateProductInput,
  UpdateProductInput,
  ProductFilters,
  PaginatedResult,
  DeleteResult,
} from "../types"

function sanitize(input: CreateProductInput): CreateProductInput
function sanitize(input: UpdateProductInput): UpdateProductInput
function sanitize(
  input: CreateProductInput | UpdateProductInput,
): CreateProductInput | UpdateProductInput {
  const result: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(input)) {
    result[key] = value === "" ? null : value
  }
  return result as CreateProductInput | UpdateProductInput
}

export const productService = {
  async list(
    storeId: string,
    filters: ProductFilters,
  ): Promise<PaginatedResult<ProductWithRelations>> {
    const { data, count } = await productRepo.list(storeId, filters)
    return {
      data,
      count,
      page: filters.page,
      pageSize: filters.pageSize,
      pageCount: Math.ceil(count / filters.pageSize),
    }
  },

  async getById(storeId: string, id: string): Promise<ProductWithRelations | null> {
    return productRepo.getById(storeId, id)
  },

  async generateUniqueSku(storeId: string, name: string): Promise<string> {
    const base = generateSkuBase(name)

    if (!(await productRepo.skuExists(storeId, base))) return base

    let index = 2
    let candidate = `${base}-${String(index).padStart(2, "0")}`
    while (await productRepo.skuExists(storeId, candidate)) {
      index++
      candidate = `${base}-${String(index).padStart(2, "0")}`
    }
    return candidate
  },

  async create(storeId: string, input: CreateProductInput): Promise<Product> {
    const parsed = parseOrThrow(
      createProductSchema,
      input,
      "Invalid product details",
    )
    const clean = sanitize(parsed) as CreateProductInput

    const sku =
      clean.sku?.trim() || (await this.generateUniqueSku(storeId, clean.name))
    const barcode = clean.barcode?.trim() || sku
    const qr_code = clean.qr_code?.trim() || sku

    return productRepo.insert(storeId, { ...clean, sku, barcode, qr_code })
  },

  async update(
    storeId: string,
    id: string,
    input: UpdateProductInput,
  ): Promise<Product> {
    const parsed = parseOrThrow(
      updateProductSchema,
      input,
      "Invalid product details",
    )
    return productRepo.update(storeId, id, sanitize(parsed))
  },

  async archive(storeId: string, id: string): Promise<Product> {
    return productRepo.archive(storeId, id)
  },

  async delete(storeId: string, id: string): Promise<DeleteResult> {
    const hasStock = await productRepo.hasCurrentStock(storeId, id)

    if (hasStock) {
      return {
        success: false,
        blocked: true,
        warning:
          "Cannot delete this product while it still has stock in inventory. Sell or remove its stock first.",
      }
    }

    // inventory row cascades away; transaction history is preserved via
    // ON DELETE SET NULL + denormalized product_name/product_sku/store_id snapshots
    await productRepo.delete(storeId, id)
    return { success: true, blocked: false }
  },

  async isSkuTaken(storeId: string, sku: string, excludeId?: string): Promise<boolean> {
    const existing = await productRepo.findBySku(storeId, sku)
    if (!existing) return false
    return excludeId ? existing.id !== excludeId : true
  },

  async isBarcodeTaken(
    storeId: string,
    barcode: string,
    excludeId?: string,
  ): Promise<boolean> {
    const existing = await productRepo.findByBarcode(storeId, barcode)
    if (!existing) return false
    return excludeId ? existing.id !== excludeId : true
  },

  async isQrCodeTaken(
    storeId: string,
    qrCode: string,
    excludeId?: string,
  ): Promise<boolean> {
    const existing = await productRepo.findByQrCode(storeId, qrCode)
    if (!existing) return false
    return excludeId ? existing.id !== excludeId : true
  },
}
