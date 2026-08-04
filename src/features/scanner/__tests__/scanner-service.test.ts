import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("../repositories/scanner-repo", () => ({
  scannerRepo: {
    findByBarcodeOrQr: vi.fn(),
    findBySku: vi.fn(),
  },
}))

import { scannerRepo } from "../repositories/scanner-repo"
import { scannerService } from "../services/scanner-service"

const repo = vi.mocked(scannerRepo)

describe("scannerService", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("lookup delegates to findByBarcodeOrQr", async () => {
    const product = { id: "p1", name: "Tea", sku: "TEA-001" }
    repo.findByBarcodeOrQr.mockResolvedValue(product as never)

    const result = await scannerService.lookup("store1", "123456")

    expect(repo.findByBarcodeOrQr).toHaveBeenCalledWith("store1", "123456")
    expect(result).toEqual(product)
  })

  it("lookupBySku delegates to findBySku", async () => {
    repo.findBySku.mockResolvedValue(null)

    await scannerService.lookupBySku("store1", "TEA-001")

    expect(repo.findBySku).toHaveBeenCalledWith("store1", "TEA-001")
  })
})
