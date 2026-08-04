export interface ScannedProduct {
  id: string
  name: string
  sku: string
  barcode: string | null
  qr_code: string | null
  status: string
}
