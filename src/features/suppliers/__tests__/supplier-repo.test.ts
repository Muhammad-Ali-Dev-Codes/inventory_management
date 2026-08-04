import { beforeEach, describe, expect, it, vi } from "vitest"

const { mockListSuppliers, mockInsertSupplier, mockFindSupplierByName, mockCountSupplierProducts } =
  vi.hoisted(() => ({
    mockListSuppliers: vi.fn(),
    mockInsertSupplier: vi.fn(),
    mockFindSupplierByName: vi.fn(),
    mockCountSupplierProducts: vi.fn(),
  }))

vi.mock("@/shared/offline", () => ({
  offlineManager: {
    listSuppliers: mockListSuppliers,
    getSupplier: vi.fn(),
    insertSupplier: mockInsertSupplier,
    updateSupplier: vi.fn(),
    deleteSupplier: vi.fn(),
    findSupplierByName: mockFindSupplierByName,
    countSupplierProducts: mockCountSupplierProducts,
  },
}))

import { supplierRepo } from "../repositories/supplier-repo"
import type { Supplier } from "../types"

const supplier: Supplier = {
  id: "s1",
  store_id: "store1",
  name: "Acme",
  contact_name: null,
  email: null,
  phone: null,
  address: null,
  status: "active",
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
}

describe("supplierRepo", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("list delegates to offlineManager.listSuppliers", async () => {
    mockListSuppliers.mockResolvedValue({ data: [supplier], count: 1 })

    const result = await supplierRepo.list("store1", {
      search: undefined,
      status: "all",
      page: 1,
      pageSize: 10,
    })

    expect(result.count).toBe(1)
    expect(result.data[0].name).toBe("Acme")
    expect(mockListSuppliers).toHaveBeenCalledWith("store1", {
      search: undefined,
      status: "all",
      page: 1,
      pageSize: 10,
    })
  })

  it("list throws on error", async () => {
    mockListSuppliers.mockRejectedValue(new Error("boom"))

    await expect(
      supplierRepo.list("store1", { status: "all", page: 1, pageSize: 10 }),
    ).rejects.toThrow("boom")
  })

  it("insert delegates to offlineManager.insertSupplier", async () => {
    mockInsertSupplier.mockResolvedValue(supplier)

    await supplierRepo.insert("store1", { name: "Acme", address: "123 St" })

    expect(mockInsertSupplier).toHaveBeenCalledWith("store1", { name: "Acme", address: "123 St" })
  })

  describe("findByName", () => {
    it("returns null when no supplier matches", async () => {
      mockFindSupplierByName.mockResolvedValue(null)

      const result = await supplierRepo.findByName("store1", "Acme")
      expect(result).toBeNull()
    })

    it("returns the supplier when a different id matches the name", async () => {
      mockFindSupplierByName.mockResolvedValue(supplier)

      const result = await supplierRepo.findByName("store1", "Acme", "s2")
      expect(result?.id).toBe("s1")
    })

    it("treats the match as a duplicate when the id equals the excluded id", async () => {
      mockFindSupplierByName.mockResolvedValue(null)

      const result = await supplierRepo.findByName("store1", "Acme", "s1")
      expect(result).toBeNull()
    })
  })

  it("countProducts delegates to offlineManager", async () => {
    mockCountSupplierProducts.mockResolvedValue(7)

    const count = await supplierRepo.countProducts("store1", "s1")
    expect(count).toBe(7)
    expect(mockCountSupplierProducts).toHaveBeenCalledWith("store1", "s1")
  })
})
