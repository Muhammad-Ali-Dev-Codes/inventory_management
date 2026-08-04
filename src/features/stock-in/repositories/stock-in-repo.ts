import { offlineManager } from "@/shared/offline"
import type { StockInTransaction, StockInWithProduct, StockInFilters } from "../types"

export const stockInRepo = {
  async list(
    storeId: string,
    filters: StockInFilters,
  ): Promise<{ data: StockInWithProduct[]; count: number }> {
    const { data, count } = await offlineManager.listTransactions(storeId, {
      ...filters,
      type: "STOCK_IN",
    })
    return {
      data: data.map((txn) => ({
        id: txn.id,
        product_id: txn.product_id,
        supplier_id: txn.supplier_id,
        type: "STOCK_IN" as const,
        quantity: txn.quantity,
        unit_cost: txn.unit_cost,
        reference: txn.reference,
        invoice_number: txn.invoice_number,
        notes: txn.notes,
        received_by: txn.received_by,
        transaction_date: txn.transaction_date,
        created_by: txn.created_by,
        created_at: txn.created_at,
        product_name: txn.product_name ?? "",
        product_sku: txn.product_sku ?? "",
        supplier_name: txn.category_name ?? null,
      })),
      count,
    }
  },

  async getById(storeId: string, id: string): Promise<StockInWithProduct | null> {
    const txn = await offlineManager.getTransaction(storeId, id)
    if (!txn || txn.type !== "STOCK_IN") return null
    return {
      id: txn.id,
      product_id: txn.product_id,
      supplier_id: txn.supplier_id,
      type: "STOCK_IN",
      quantity: txn.quantity,
      unit_cost: txn.unit_cost,
      reference: txn.reference,
      invoice_number: txn.invoice_number,
      notes: txn.notes,
      received_by: txn.received_by,
      transaction_date: txn.transaction_date,
      created_by: txn.created_by,
      created_at: txn.created_at,
      product_name: txn.product_name ?? "",
      product_sku: txn.product_sku ?? "",
      supplier_name: txn.category_name ?? null,
    }
  },

  async recordMovement(
    input: {
      store_id: string
      product_id: string
      type: "STOCK_IN"
      quantity: number
      unit_cost?: number | null
      supplier_id?: string | null
      invoice_number?: string | null
      received_by?: string | null
      transaction_date?: string | null
      reference?: string | null
      notes?: string | null
    },
  ): Promise<{ transaction: StockInTransaction; quantity: number }> {
    const result = await offlineManager.executeStockMovement({
      store_id: input.store_id,
      product_id: input.product_id,
      type: input.type,
      quantity: input.quantity,
      unit_cost: input.unit_cost,
      supplier_id: input.supplier_id,
      invoice_number: input.invoice_number,
      received_by: input.received_by,
      transaction_date: input.transaction_date,
      reference: input.reference,
      notes: input.notes,
    })
    return {
      transaction: {
        id: result.transaction.id,
        product_id: result.transaction.product_id,
        supplier_id: result.transaction.supplier_id,
        type: "STOCK_IN",
        quantity: result.transaction.quantity,
        unit_cost: result.transaction.unit_cost,
        reference: result.transaction.reference,
        invoice_number: result.transaction.invoice_number,
        notes: result.transaction.notes,
        received_by: result.transaction.received_by,
        transaction_date: result.transaction.transaction_date,
        created_by: result.transaction.created_by,
        created_at: result.transaction.created_at,
      },
      quantity: result.quantity,
    }
  },
}
