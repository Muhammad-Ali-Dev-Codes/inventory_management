import { offlineManager } from "@/shared/offline"
import type {
  Product,
  ProductWithRelations,
  CreateProductInput,
  UpdateProductInput,
  ProductFilters,
} from "../types"

export const productRepo = {
  async list(
    storeId: string,
    filters: ProductFilters,
  ): Promise<{ data: ProductWithRelations[]; count: number }> {
    const { data, count } = await offlineManager.listProducts(storeId, filters)
    return {
      data: data.map((row) => ({
        id: row.id,
        store_id: row.store_id,
        name: row.name,
        sku: row.sku,
        barcode: row.barcode,
        qr_code: row.qr_code,
        supplier_id: row.supplier_id,
        category_id: row.category_id,
        purchase_price: row.purchase_price,
        selling_price: row.selling_price,
        unit: row.unit,
        min_stock: row.min_stock,
        description: row.description,
        image_url: row.image_url,
        status: row.status,
        created_at: row.created_at,
        updated_at: row.updated_at,
        category_name: row.category_name,
        supplier_name: row.supplier_name,
      })),
      count,
    }
  },

  async getById(storeId: string, id: string): Promise<ProductWithRelations | null> {
    const row = await offlineManager.getProduct(storeId, id)
    if (!row) return null
    return {
      id: row.id,
      store_id: row.store_id,
      name: row.name,
      sku: row.sku,
      barcode: row.barcode,
      qr_code: row.qr_code,
      supplier_id: row.supplier_id,
      category_id: row.category_id,
      purchase_price: row.purchase_price,
      selling_price: row.selling_price,
      unit: row.unit,
      min_stock: row.min_stock,
      description: row.description,
      image_url: row.image_url,
      status: row.status,
      created_at: row.created_at,
      updated_at: row.updated_at,
      category_name: row.category_name,
      supplier_name: row.supplier_name,
    }
  },

  async skuExists(storeId: string, sku: string): Promise<boolean> {
    return offlineManager.skuExists(storeId, sku)
  },

  async findBySku(storeId: string, sku: string): Promise<Product | null> {
    const row = await offlineManager.findBySku(storeId, sku)
    if (!row) return null
    return {
      id: row.id,
      store_id: row.store_id,
      name: row.name,
      sku: row.sku,
      barcode: row.barcode,
      qr_code: row.qr_code,
      supplier_id: row.supplier_id,
      category_id: row.category_id,
      purchase_price: row.purchase_price,
      selling_price: row.selling_price,
      unit: row.unit,
      min_stock: row.min_stock,
      description: row.description,
      image_url: row.image_url,
      status: row.status,
      created_at: row.created_at,
      updated_at: row.updated_at,
    }
  },

  async findByBarcode(storeId: string, barcode: string): Promise<Product | null> {
    const row = await offlineManager.findByBarcode(storeId, barcode)
    if (!row) return null
    return {
      id: row.id,
      store_id: row.store_id,
      name: row.name,
      sku: row.sku,
      barcode: row.barcode,
      qr_code: row.qr_code,
      supplier_id: row.supplier_id,
      category_id: row.category_id,
      purchase_price: row.purchase_price,
      selling_price: row.selling_price,
      unit: row.unit,
      min_stock: row.min_stock,
      description: row.description,
      image_url: row.image_url,
      status: row.status,
      created_at: row.created_at,
      updated_at: row.updated_at,
    }
  },

  async findByQrCode(storeId: string, qrCode: string): Promise<Product | null> {
    const row = await offlineManager.findByQrCode(storeId, qrCode)
    if (!row) return null
    return {
      id: row.id,
      store_id: row.store_id,
      name: row.name,
      sku: row.sku,
      barcode: row.barcode,
      qr_code: row.qr_code,
      supplier_id: row.supplier_id,
      category_id: row.category_id,
      purchase_price: row.purchase_price,
      selling_price: row.selling_price,
      unit: row.unit,
      min_stock: row.min_stock,
      description: row.description,
      image_url: row.image_url,
      status: row.status,
      created_at: row.created_at,
      updated_at: row.updated_at,
    }
  },

  async insert(storeId: string, input: CreateProductInput): Promise<Product> {
    const row = await offlineManager.insertProduct(storeId, input as unknown as Record<string, unknown>)
    return {
      id: row.id,
      store_id: row.store_id,
      name: row.name,
      sku: row.sku,
      barcode: row.barcode,
      qr_code: row.qr_code,
      supplier_id: row.supplier_id,
      category_id: row.category_id,
      purchase_price: row.purchase_price,
      selling_price: row.selling_price,
      unit: row.unit,
      min_stock: row.min_stock,
      description: row.description,
      image_url: row.image_url,
      status: row.status,
      created_at: row.created_at,
      updated_at: row.updated_at,
    }
  },

  async update(
    storeId: string,
    id: string,
    input: UpdateProductInput,
  ): Promise<Product> {
    const row = await offlineManager.updateProduct(storeId, id, input as unknown as Record<string, unknown>)
    return {
      id: row.id,
      store_id: row.store_id,
      name: row.name,
      sku: row.sku,
      barcode: row.barcode,
      qr_code: row.qr_code,
      supplier_id: row.supplier_id,
      category_id: row.category_id,
      purchase_price: row.purchase_price,
      selling_price: row.selling_price,
      unit: row.unit,
      min_stock: row.min_stock,
      description: row.description,
      image_url: row.image_url,
      status: row.status,
      created_at: row.created_at,
      updated_at: row.updated_at,
    }
  },

  async archive(storeId: string, id: string): Promise<Product> {
    const row = await offlineManager.archiveProduct(storeId, id)
    return {
      id: row.id,
      store_id: row.store_id,
      name: row.name,
      sku: row.sku,
      barcode: row.barcode,
      qr_code: row.qr_code,
      supplier_id: row.supplier_id,
      category_id: row.category_id,
      purchase_price: row.purchase_price,
      selling_price: row.selling_price,
      unit: row.unit,
      min_stock: row.min_stock,
      description: row.description,
      image_url: row.image_url,
      status: row.status,
      created_at: row.created_at,
      updated_at: row.updated_at,
    }
  },

  async delete(storeId: string, id: string): Promise<void> {
    return offlineManager.deleteProduct(storeId, id)
  },

  async hasCurrentStock(storeId: string, productId: string): Promise<boolean> {
    return offlineManager.hasCurrentStock(storeId, productId)
  },
}
