import { offlineManager } from "@/shared/offline"
import type {
  Transaction,
  TransactionWithRelations,
  TransactionFilters,
  TransactionType,
} from "../types"

export const transactionsRepo = {
  async list(
    storeId: string,
    filters: TransactionFilters,
  ): Promise<{ data: TransactionWithRelations[]; count: number }> {
    const { data, count } = await offlineManager.listTransactions(storeId, {
      search: filters.search,
      product_id: filters.product_id,
      category_id: filters.category_id,
      supplier_id: filters.supplier_id,
      type: filters.type,
      status: filters.status,
      date_from: filters.date_from,
      date_to: filters.date_to,
      sortBy: filters.sortBy,
      sortOrder: filters.sortOrder,
      page: filters.page,
      pageSize: filters.pageSize,
    })
    return {
      data: data.map((txn) => ({
        id: txn.id,
        product_id: txn.product_id,
        supplier_id: txn.supplier_id,
        category_id: txn.category_id,
        type: txn.type as Transaction["type"],
        quantity: txn.quantity,
        unit_cost: txn.unit_cost,
        selling_price: txn.selling_price,
        inventory_before: txn.inventory_before,
        inventory_after: txn.inventory_after,
        reference: txn.reference,
        invoice_number: txn.invoice_number,
        notes: txn.notes,
        received_by: txn.received_by,
        customer_name: txn.customer_name,
        sold_by: txn.sold_by,
        transaction_date: txn.transaction_date,
        created_by: txn.created_by,
        created_at: txn.created_at,
        updated_at: txn.updated_at,
        status: txn.status as Transaction["status"],
        product_name: txn.product_name ?? "",
        product_sku: txn.product_sku ?? "",
        store_id: txn.store_id,
        category_name: txn.category_name,
        supplier_name: null,
      })),
      count,
    }
  },

  async getById(storeId: string, id: string): Promise<TransactionWithRelations | null> {
    const txn = await offlineManager.getTransaction(storeId, id)
    if (!txn) return null
    return {
      id: txn.id,
      product_id: txn.product_id,
      supplier_id: txn.supplier_id,
      category_id: txn.category_id,
      type: txn.type as Transaction["type"],
      quantity: txn.quantity,
      unit_cost: txn.unit_cost,
      selling_price: txn.selling_price,
      inventory_before: txn.inventory_before,
      inventory_after: txn.inventory_after,
      reference: txn.reference,
      invoice_number: txn.invoice_number,
      notes: txn.notes,
      received_by: txn.received_by,
      customer_name: txn.customer_name,
      sold_by: txn.sold_by,
      transaction_date: txn.transaction_date,
      created_by: txn.created_by,
      created_at: txn.created_at,
      updated_at: txn.updated_at,
      status: txn.status as Transaction["status"],
      product_name: txn.product_name ?? "",
      product_sku: txn.product_sku ?? "",
      store_id: txn.store_id,
      category_name: txn.category_name,
      supplier_name: null,
    }
  },

  async generateReference(type: TransactionType): Promise<string> {
    return offlineManager.generateTransactionReference(type)
  },
}
