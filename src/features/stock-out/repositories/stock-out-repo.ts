import { offlineManager } from "@/shared/offline"
import type { StockOutTransaction, StockOutWithProduct, StockOutFilters } from "../types"

export const stockOutRepo = {
  async list(
    storeId: string,
    filters: StockOutFilters,
  ): Promise<{ data: StockOutWithProduct[]; count: number }> {
    const { data, count } = await offlineManager.listTransactions(storeId, {
      ...filters,
      type: "STOCK_OUT",
    })
    return {
      data: data.map((txn) => ({
        id: txn.id,
        product_id: txn.product_id,
        type: "STOCK_OUT" as const,
        quantity: txn.quantity,
        selling_price: txn.selling_price,
        reference: txn.reference,
        customer_name: txn.customer_name,
        notes: txn.notes,
        sold_by: txn.sold_by,
        created_by: txn.created_by,
        created_at: txn.created_at,
        product_name: txn.product_name ?? "",
        product_sku: txn.product_sku ?? "",
        product_barcode: null,
      })),
      count,
    }
  },

  async getById(storeId: string, id: string): Promise<StockOutWithProduct | null> {
    const txn = await offlineManager.getTransaction(storeId, id)
    if (!txn || txn.type !== "STOCK_OUT") return null
    return {
      id: txn.id,
      product_id: txn.product_id,
      type: "STOCK_OUT",
      quantity: txn.quantity,
      selling_price: txn.selling_price,
      reference: txn.reference,
      customer_name: txn.customer_name,
      notes: txn.notes,
      sold_by: txn.sold_by,
      created_by: txn.created_by,
      created_at: txn.created_at,
      product_name: txn.product_name ?? "",
      product_sku: txn.product_sku ?? "",
      product_barcode: null,
    }
  },

  async getProductStock(productId: string): Promise<number> {
    const connectivity = (await import("@/shared/offline/connectivity")).getConnectivity()
    if (connectivity.isOnline) {
      const { createBrowserSupabase } = await import("@/shared/lib/supabase-browser")
      const supabase = createBrowserSupabase()
      const { data: inv, error } = await supabase
        .from("inventory")
        .select("quantity")
        .eq("product_id", productId)
        .maybeSingle()
      if (error) throw error
      return inv?.quantity ?? 0
    }
    const { getDatabase } = await import("@/shared/lib/database")
    const db = getDatabase()
    const inv = await db.inventory.get(productId)
    return inv?.quantity ?? 0
  },

  async recordMovement(
    input: {
      store_id: string
      product_id: string
      type: "STOCK_OUT"
      quantity: number
      selling_price?: number | null
      reference?: string | null
      customer_name?: string | null
      notes?: string | null
      sold_by?: string | null
    },
  ): Promise<{ transaction: StockOutTransaction; quantity: number }> {
    const result = await offlineManager.executeStockMovement({
      store_id: input.store_id,
      product_id: input.product_id,
      type: input.type,
      quantity: input.quantity,
      selling_price: input.selling_price,
      reference: input.reference,
      customer_name: input.customer_name,
      notes: input.notes,
      sold_by: input.sold_by,
    })
    return {
      transaction: {
        id: result.transaction.id,
        product_id: result.transaction.product_id,
        type: "STOCK_OUT",
        quantity: result.transaction.quantity,
        selling_price: result.transaction.selling_price,
        reference: result.transaction.reference,
        customer_name: result.transaction.customer_name,
        notes: result.transaction.notes,
        sold_by: result.transaction.sold_by,
        created_by: result.transaction.created_by,
        created_at: result.transaction.created_at,
      },
      quantity: result.quantity,
    }
  },
}
