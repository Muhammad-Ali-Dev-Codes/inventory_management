import { offlineManager } from "@/shared/offline"
import type { Supplier, SupplierFilters, CreateSupplierInput, UpdateSupplierInput } from "../types"

export const supplierRepo = {
  async list(
    storeId: string,
    filters: SupplierFilters,
  ): Promise<{ data: Supplier[]; count: number }> {
    return offlineManager.listSuppliers(storeId, filters)
  },

  async getById(storeId: string, id: string): Promise<Supplier | null> {
    return offlineManager.getSupplier(storeId, id)
  },

  async insert(
    storeId: string,
    input: CreateSupplierInput,
  ): Promise<Supplier> {
    return offlineManager.insertSupplier(storeId, input as unknown as Record<string, unknown>)
  },

  async findByName(
    storeId: string,
    name: string,
    excludeId?: string,
  ): Promise<Supplier | null> {
    return offlineManager.findSupplierByName(storeId, name, excludeId)
  },

  async update(
    storeId: string,
    id: string,
    input: UpdateSupplierInput,
  ): Promise<Supplier> {
    return offlineManager.updateSupplier(storeId, id, input as unknown as Record<string, unknown>)
  },

  async delete(storeId: string, id: string): Promise<void> {
    return offlineManager.deleteSupplier(storeId, id)
  },

  async countProducts(
    storeId: string,
    supplierId: string,
  ): Promise<number> {
    return offlineManager.countSupplierProducts(storeId, supplierId)
  },
}
