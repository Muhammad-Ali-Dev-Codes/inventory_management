import { offlineManager } from "@/shared/offline"
import type { InventoryFilters } from "../types"

interface InventoryRaw {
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

export const inventoryRepo = {
  async list(
    storeId: string,
    filters: InventoryFilters,
  ): Promise<{ data: InventoryRaw[]; count: number }> {
    return offlineManager.listInventory(storeId, filters)
  },

  async getByProductId(
    storeId: string,
    productId: string,
  ): Promise<InventoryRaw | null> {
    return offlineManager.getInventoryItem(storeId, productId)
  },
}
