import { extractErrorMessage, parseOrThrow } from "@/shared/utils"
import { stockOutRepo } from "../repositories/stock-out-repo"
import { createStockOutSchema } from "../schemas"
import type {
  StockOutWithProduct,
  CreateStockOutInput,
  StockOutFilters,
  PaginatedResult,
  StockOutResult,
} from "../types"

function sanitize(input: CreateStockOutInput): CreateStockOutInput {
  const result: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(input)) {
    result[key] = value === "" ? undefined : value
  }
  return result as unknown as CreateStockOutInput
}

export const stockOutService = {
  async list(
    storeId: string,
    filters: StockOutFilters,
  ): Promise<PaginatedResult<StockOutWithProduct>> {
    const { data, count } = await stockOutRepo.list(storeId, filters)
    return {
      data,
      count,
      page: filters.page,
      pageSize: filters.pageSize,
      pageCount: Math.ceil(count / filters.pageSize),
    }
  },

  async getById(storeId: string, id: string): Promise<StockOutWithProduct | null> {
    return stockOutRepo.getById(storeId, id)
  },

  async getAvailableStock(productId: string): Promise<number> {
    return stockOutRepo.getProductStock(productId)
  },

  async create(
    storeId: string,
    input: CreateStockOutInput,
  ): Promise<StockOutResult> {
    const parsed = parseOrThrow(
      createStockOutSchema,
      input,
      "Invalid sale details",
    )
    const sanitized = sanitize(parsed)

    try {
      const { transaction, quantity } = await stockOutRepo.recordMovement({
        store_id: storeId,
        product_id: sanitized.product_id,
        type: "STOCK_OUT",
        quantity: sanitized.quantity,
        selling_price: sanitized.selling_price,
        reference: sanitized.reference,
        customer_name: sanitized.customer_name,
        notes: sanitized.notes,
        sold_by: sanitized.sold_by,
      })

      return { transaction, current_quantity: quantity }
    } catch (error) {
      throw new Error(extractErrorMessage(error))
    }
  },
}
