import { parseOrThrow } from "@/shared/utils"
import { stockInRepo } from "../repositories/stock-in-repo"
import { createStockInSchema } from "../schemas"
import type {
  StockInWithProduct,
  CreateStockInInput,
  StockInFilters,
  PaginatedResult,
  StockInResult,
} from "../types"

function sanitize(input: CreateStockInInput): CreateStockInInput {
  const result: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(input)) {
    result[key] = value === "" ? undefined : value
  }
  return result as unknown as CreateStockInInput
}

export const stockInService = {
  async list(
    storeId: string,
    filters: StockInFilters,
  ): Promise<PaginatedResult<StockInWithProduct>> {
    const { data, count } = await stockInRepo.list(storeId, filters)
    return {
      data,
      count,
      page: filters.page,
      pageSize: filters.pageSize,
      pageCount: Math.ceil(count / filters.pageSize),
    }
  },

  async getById(storeId: string, id: string): Promise<StockInWithProduct | null> {
    return stockInRepo.getById(storeId, id)
  },

  async create(
    storeId: string,
    input: CreateStockInInput,
  ): Promise<StockInResult> {
    const parsed = parseOrThrow(
      createStockInSchema,
      input,
      "Invalid stock-in details",
    )
    const sanitized = sanitize(parsed)

    const { transaction, quantity } = await stockInRepo.recordMovement({
      store_id: storeId,
      product_id: sanitized.product_id,
      type: "STOCK_IN",
      quantity: sanitized.quantity,
      unit_cost: sanitized.unit_cost,
      supplier_id: sanitized.supplier_id,
      invoice_number: sanitized.invoice_number,
      received_by: sanitized.received_by,
      transaction_date: sanitized.transaction_date,
      reference: sanitized.reference,
      notes: sanitized.notes,
    })

    return { transaction, new_quantity: quantity }
  },
}
