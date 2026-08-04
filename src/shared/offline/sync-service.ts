import { getDatabase } from "@/shared/lib/database"
import { getConnectivity } from "./connectivity"
import { offlineManager } from "./manager"
import type { PendingOperation, SyncResult } from "./types"
import { reportError } from "@/shared/lib/error-logger"

const MAX_RETRIES = 5

function calculateBackoff(retryCount: number): number {
  return Math.min(1000 * Math.pow(2, retryCount), 30_000)
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export const syncService = {
  async syncAll(): Promise<SyncResult> {
    const connectivity = getConnectivity()
    if (!connectivity.isOnline) {
      return { total: 0, succeeded: 0, failed: 0, errors: [] }
    }

    const db = getDatabase()
    const ops = await db.pending_operations
      .where("status")
      .anyOf(["pending", "failed"])
      .toArray()

    const result: SyncResult = {
      total: ops.length,
      succeeded: 0,
      failed: 0,
      errors: [],
    }

    // Sort by creation time to maintain order
    ops.sort((a, b) => a.createdAt.localeCompare(b.createdAt))

    for (const op of ops) {
      if (op.retryCount >= MAX_RETRIES) {
        result.failed++
        result.errors.push({ operationId: op.id, error: "Max retries exceeded" })
        continue
      }

      try {
        await offlineManager.markOperationSyncing(op.id)
        await this.executeOperation(op)
        await offlineManager.markOperationCompleted(op.id)
        result.succeeded++
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error)
        await offlineManager.markOperationFailed(op.id, msg)
        result.failed++
        result.errors.push({ operationId: op.id, error: msg })

        // Exponential backoff before next operation
        const backoff = calculateBackoff(op.retryCount)
        await sleep(backoff)
      }
    }

    // Clear completed operations
    await offlineManager.clearCompletedOperations()

    // Invalidate TanStack Query cache if any operations succeeded
    if (result.succeeded > 0) {
      this.invalidateCache()
    }

    return result
  },

  async executeOperation(op: PendingOperation): Promise<void> {
    const supabase = (await import("@/shared/lib/supabase-browser")).createBrowserSupabase()

    switch (op.entity) {
      case "product":
        await this.syncProduct(op, supabase)
        break
      case "category":
        await this.syncCategory(op, supabase)
        break
      case "supplier":
        await this.syncSupplier(op, supabase)
        break
      case "stock_in":
      case "stock_out":
        await this.syncStockMovement(op, supabase)
        break
      default:
        throw new Error(`Unknown entity type: ${op.entity}`)
    }
  },

  async syncProduct(
    op: PendingOperation,
    supabase: ReturnType<typeof import("@/shared/lib/supabase-browser").createBrowserSupabase>,
  ): Promise<void> {
    const db = getDatabase()

    switch (op.operationType) {
      case "create": {
        const { id: _localId, ...insertData } = op.payload as Record<string, unknown>
        const { data, error } = await supabase
          .from("products")
          .insert(insertData)
          .select("*")
          .single()
        if (error) throw error
        // Replace local ID with server ID
        await db.products.delete(op.entityId)
        await db.products.put(data as unknown as import("@/shared/lib/database").ProductRecord)
        break
      }
      case "update": {
        const { store_id, ...updateData } = op.payload as Record<string, unknown>
        const { error } = await supabase
          .from("products")
          .update(updateData)
          .eq("id", op.entityId)
        if (error) throw error
        break
      }
      case "delete": {
        const { error } = await supabase
          .from("products")
          .delete()
          .eq("id", op.entityId)
        if (error) throw error
        break
      }
    }
  },

  async syncCategory(
    op: PendingOperation,
    supabase: ReturnType<typeof import("@/shared/lib/supabase-browser").createBrowserSupabase>,
  ): Promise<void> {
    const db = getDatabase()

    switch (op.operationType) {
      case "create": {
        const { id: _localId, ...insertData } = op.payload as Record<string, unknown>
        const { data, error } = await supabase
          .from("categories")
          .insert(insertData)
          .select("*")
          .single()
        if (error) throw error
        await db.categories.delete(op.entityId)
        await db.categories.put(data as unknown as import("@/shared/lib/database").CategoryRecord)
        break
      }
      case "update": {
        const { store_id, ...updateData } = op.payload as Record<string, unknown>
        const { error } = await supabase
          .from("categories")
          .update(updateData)
          .eq("id", op.entityId)
        if (error) throw error
        break
      }
      case "delete": {
        const { error } = await supabase
          .from("categories")
          .delete()
          .eq("id", op.entityId)
        if (error) throw error
        break
      }
    }
  },

  async syncSupplier(
    op: PendingOperation,
    supabase: ReturnType<typeof import("@/shared/lib/supabase-browser").createBrowserSupabase>,
  ): Promise<void> {
    const db = getDatabase()

    switch (op.operationType) {
      case "create": {
        const { id: _localId, ...insertData } = op.payload as Record<string, unknown>
        const { data, error } = await supabase
          .from("suppliers")
          .insert(insertData)
          .select("*")
          .single()
        if (error) throw error
        await db.suppliers.delete(op.entityId)
        await db.suppliers.put(data as unknown as import("@/shared/lib/database").SupplierRecord)
        break
      }
      case "update": {
        const { store_id, ...updateData } = op.payload as Record<string, unknown>
        const { error } = await supabase
          .from("suppliers")
          .update(updateData)
          .eq("id", op.entityId)
        if (error) throw error
        break
      }
      case "delete": {
        const { error } = await supabase
          .from("suppliers")
          .delete()
          .eq("id", op.entityId)
        if (error) throw error
        break
      }
    }
  },

  async syncStockMovement(
    op: PendingOperation,
    supabase: ReturnType<typeof import("@/shared/lib/supabase-browser").createBrowserSupabase>,
  ): Promise<void> {
    const payload = op.payload as Record<string, unknown>
    const type = op.entity === "stock_in" ? "STOCK_IN" : "STOCK_OUT"

    const rpcParams: Record<string, unknown> = {
      p_store_id: payload.store_id,
      p_product_id: payload.product_id,
      p_type: type,
      p_quantity: payload.quantity,
    }
    if (payload.unit_cost !== undefined) rpcParams.p_unit_cost = payload.unit_cost
    if (payload.selling_price !== undefined) rpcParams.p_selling_price = payload.selling_price
    if (payload.supplier_id !== undefined) rpcParams.p_supplier_id = payload.supplier_id
    if (payload.invoice_number !== undefined) rpcParams.p_invoice_number = payload.invoice_number
    if (payload.received_by !== undefined) rpcParams.p_received_by = payload.received_by
    if (payload.transaction_date !== undefined) rpcParams.p_transaction_date = payload.transaction_date
    if (payload.reference !== undefined) rpcParams.p_reference = payload.reference
    if (payload.notes !== undefined) rpcParams.p_notes = payload.notes
    if (payload.customer_name !== undefined) rpcParams.p_customer_name = payload.customer_name
    if (payload.sold_by !== undefined) rpcParams.p_sold_by = payload.sold_by

    const { data, error } = await supabase.rpc("record_stock_movement", rpcParams)
    if (error) throw error

    // Update local transaction with server-generated data
    const result = data as unknown as {
      transaction: Record<string, unknown>
      quantity: number
    }
    const db = getDatabase()
    const serverTxn = result.transaction as unknown as import("@/shared/lib/database").TransactionRecord
    await db.transactions.put(serverTxn)

    // Update inventory with server-authoritative quantity
    const inv = await db.inventory.get(payload.product_id as string)
    if (inv) {
      await db.inventory.put({
        ...inv,
        quantity: Number(result.quantity),
        updated_at: new Date().toISOString(),
      })
    }
  },

  invalidateCache(): void {
    // Trigger TanStack Query cache invalidation
    // This is called after sync to refresh UI data
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("offline-sync-complete"))
    }
  },
}

// Listen for online events to trigger automatic sync
if (typeof window !== "undefined") {
  const connectivity = getConnectivity()
  connectivity.subscribe((isOnline) => {
    if (isOnline) {
      // Delay sync slightly to allow connection to stabilize
      setTimeout(() => {
        syncService.syncAll().catch((error) => {
          reportError(error, "error", { context: "auto-sync" })
        })
      }, 1000)
    }
  })
}
