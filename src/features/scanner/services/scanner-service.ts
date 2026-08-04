import { scannerRepo } from "../repositories/scanner-repo"
import type { ScannedProduct } from "../types"

export const scannerService = {
  async lookup(storeId: string, value: string): Promise<ScannedProduct | null> {
    return scannerRepo.findByBarcodeOrQr(storeId, value)
  },

  async lookupBySku(storeId: string, sku: string): Promise<ScannedProduct | null> {
    return scannerRepo.findBySku(storeId, sku)
  },
}
