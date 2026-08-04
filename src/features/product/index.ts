export type {
  Product,
  ProductWithRelations,
  CreateProductInput,
  UpdateProductInput,
  ProductFilters,
  PaginatedResult,
  DeleteResult,
} from "./types"

export { createProductSchema } from "./schemas"
export type { CreateProductFormData, ProductUnit } from "./schemas"

export {
  productKeys,
  PAGE_SIZE,
  PRODUCT_UNITS,
  STATUS_OPTIONS,
  SORT_OPTIONS,
  DEFAULT_FILTERS,
} from "./constants"

export { productRepo } from "./repositories/product-repo"

export { productService } from "./services/product-service"

export {
  useProducts,
  useProduct,
  useCreateProduct,
  useUpdateProduct,
  useArchiveProduct,
  useRestoreProduct,
  useDeleteProduct,
} from "./hooks"

export {
  ProductTable,
  ProductForm,
  ProductDetails,
  ProductDeleteDialog,
  ProductEmptyState,
  ProductStatusBadge,
  ProductBarcode,
  ProductQRCode,
  ProductLabel,
} from "./components"

export { generateSkuBase, normalizeSkuText, buildSku, isSkuEmpty } from "./utils/sku-utils"

export {
  getLabelValue,
  getQrValue,
  getLabelFileName,
  generateBarcodeSvg,
  generateQrCodeDataUrl,
  downloadBarcodePng,
  downloadQrPng,
} from "./utils/label-utils"
