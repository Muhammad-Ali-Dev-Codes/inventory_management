export type EntityType =
  | "product"
  | "category"
  | "supplier"
  | "inventory"
  | "transaction"
  | "stock_in"
  | "stock_out"

export type OperationType = "create" | "update" | "delete" | "stock_movement"

export type QueueStatus =
  | "pending"
  | "syncing"
  | "completed"
  | "failed"
  | "cancelled"

export interface PendingOperation {
  id: string
  entity: EntityType
  entityId: string
  operationType: OperationType
  payload: Record<string, unknown>
  status: QueueStatus
  createdAt: string
  retryCount: number
  lastAttemptAt: string | null
  errorMessage: string | null
}

export interface SyncMetadata {
  entity: EntityType
  lastSyncedAt: string | null
}

export interface DashboardCache {
  key: string
  data: unknown
  cachedAt: string
}

export interface SyncResult {
  total: number
  succeeded: number
  failed: number
  errors: Array<{ operationId: string; error: string }>
}
