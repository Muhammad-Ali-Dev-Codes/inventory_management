import { describe, expect, it, vi, beforeEach } from "vitest"
import "@testing-library/jest-dom/vitest"
import { renderHook, waitFor } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import type { ReactNode } from "react"

vi.mock("../services/stock-in-service", () => ({
  stockInService: {
    getById: vi.fn(),
  },
}))

import { stockInService } from "../services/stock-in-service"
import { useStockInDetail } from "../hooks/useStockInDetail"

function StockInTestWrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

describe("useStockInDetail", () => {
  const getById = vi.mocked(stockInService.getById)

  beforeEach(() => {
    getById.mockReset()
    getById.mockResolvedValue(null)
  })

  it("does not fetch when storeId or id is missing", () => {
    const { result } = renderHook(() => useStockInDetail("", ""), {
      wrapper: StockInTestWrapper,
    })
    expect(getById).not.toHaveBeenCalled()
    expect(result.current.isPending).toBe(true)
  })

  it("fetches only once storeId and id are present", async () => {
    getById.mockResolvedValue({ id: "t1", store_id: "store1" } as never)

    const { result } = renderHook(() => useStockInDetail("store1", "t1"), {
      wrapper: StockInTestWrapper,
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(getById).toHaveBeenCalledWith("store1", "t1")
    expect(result.current.data).toEqual({ id: "t1", store_id: "store1" })
  })

  it("returns the scoped store id to the service", async () => {
    getById.mockResolvedValue(null)

    renderHook(() => useStockInDetail("store-42", "t1"), {
      wrapper: StockInTestWrapper,
    })

    await waitFor(() => expect(getById).toHaveBeenCalled())
    expect(getById).toHaveBeenCalledWith("store-42", "t1")
  })
})
