import { offlineManager } from "@/shared/offline"
import type { ScannedProduct } from "../types"

export const scannerRepo = {
  async findByBarcodeOrQr(
    storeId: string,
    value: string,
  ): Promise<ScannedProduct | null> {
    const normalized = value.trim()
    const result = await offlineManager.findProductByBarcodeOrQr(storeId, normalized)
    if (!result) return null
    return {
      id: result.id,
      name: result.name,
      sku: result.sku,
      barcode: result.barcode,
      qr_code: result.qr_code,
      status: result.status,
    }
  },

  async findBySku(storeId: string, sku: string): Promise<ScannedProduct | null> {
    const result = await offlineManager.findProductBySku(storeId, sku.trim())
    if (!result) return null
    return {
      id: result.id,
      name: result.name,
      sku: result.sku,
      barcode: result.barcode,
      qr_code: result.qr_code,
      status: result.status,
    }
  },
}
