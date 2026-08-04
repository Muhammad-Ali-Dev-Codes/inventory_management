import Dexie, { type Table } from "dexie"
import type { PendingOperation, SyncMetadata, DashboardCache } from "@/shared/offline/types"

export interface ProductRecord {
  id: string
  store_id: string
  name: string
  sku: string
  barcode: string | null
  qr_code: string | null
  supplier_id: string
  category_id: string
  purchase_price: number
  selling_price: number
  unit: string
  min_stock: number
  description: string | null
  image_url: string | null
  status: "active" | "archived"
  created_at: string
  updated_at: string
  category_name?: string
  supplier_name?: string
}

export interface CategoryRecord {
  id: string
  store_id: string
  name: string
  description: string | null
  status: "active" | "archived"
  display_order: number
  product_count: number
  created_at: string
  updated_at: string
}

export interface SupplierRecord {
  id: string
  store_id: string
  name: string
  contact_name: string | null
  email: string | null
  phone: string | null
  address: string | null
  status: "active" | "archived"
  created_at: string
  updated_at: string
}

export interface InventoryRecord {
  id: string
  product_id: string
  quantity: number
  updated_at: string
  product_name: string
  product_sku: string
  product_unit: string
  product_min_stock: number
  product_status: string
  product_image_url: string | null
  category_name: string | null
  supplier_name: string | null
}

export interface TransactionRecord {
  id: string
  product_id: string | null
  supplier_id: string | null
  category_id: string | null
  type: string
  quantity: number
  unit_cost: number
  selling_price: number
  inventory_before: number | null
  inventory_after: number | null
  reference: string | null
  invoice_number: string | null
  notes: string | null
  received_by: string | null
  customer_name: string | null
  sold_by: string | null
  transaction_date: string
  created_by: string | null
  created_at: string
  updated_at: string
  status: string
  product_name: string | null
  product_sku: string | null
  store_id: string | null
  category_name: string | null
}

class InventoryDatabase extends Dexie {
  products!: Table<ProductRecord, string>
  categories!: Table<CategoryRecord, string>
  suppliers!: Table<SupplierRecord, string>
  inventory!: Table<InventoryRecord, string>
  transactions!: Table<TransactionRecord, string>
  pending_operations!: Table<PendingOperation, string>
  sync_metadata!: Table<SyncMetadata, string>
  dashboard_cache!: Table<DashboardCache, string>

  constructor() {
    super("inventory-db")
    this.version(1).stores({
      products: "id, store_id, name, sku, barcode, qr_code, category_id, supplier_id, status",
      categories: "id, store_id, name, status",
      suppliers: "id, store_id, name, status",
      inventory: "id, product_id",
      transactions: "id, product_id, store_id, type, reference, created_at",
      pending_operations: "id, entity, status, createdAt",
      sync_metadata: "entity",
      dashboard_cache: "key",
    })
  }
}

let dbInstance: InventoryDatabase | null = null

export function getDatabase(): InventoryDatabase {
  if (!dbInstance) {
    dbInstance = new InventoryDatabase()
  }
  return dbInstance
}

export type {
  InventoryDatabase,
}
