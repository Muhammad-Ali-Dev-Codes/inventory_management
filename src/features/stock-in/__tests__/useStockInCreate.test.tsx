import { describe, expect, it, vi, beforeEach } from "vitest"
import "@testing-library/jest-dom/vitest"
import { renderHook, act, waitFor } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import type { ReactNode } from "react"

vi.mock("../services/stock-in-service", () => ({
  stockInService: {
    create: vi.fn(),
  },
}))

import { stockInService } from "../services/stock-in-service"
import { useStockInCreate } from "../hooks/useStockInCreate"

function TestWrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

describe("useStockInCreate", () => {
  const create = vi.mocked(stockInService.create)

  beforeEach(() => {
    create.mockReset()
  })

  it("calls stockInService.create with storeId and input", async () => {
    create.mockResolvedValue({ id: "t1" } as never)

    const { result } = renderHook(() => useStockInCreate("store1"), {
      wrapper: TestWrapper,
    })

    const input = {
      product_id: "p1",
      supplier_id: "s1",
      quantity: 10,
      unit_cost: 5.5,
      transaction_date: "2026-01-15",
    }

    await act(async () => {
      await result.current.mutateAsync(input)
    })

    expect(create).toHaveBeenCalledWith("store1", input)
  })

  it("returns the created transaction on success", async () => {
    const created = { id: "t1", type: "STOCK_IN" }
    create.mockResolvedValue(created as never)

    const { result } = renderHook(() => useStockInCreate("store1"), {
      wrapper: TestWrapper,
    })

    await act(async () => {
      const res = await result.current.mutateAsync({
        product_id: "p1",
        supplier_id: "s1",
        quantity: 10,
        unit_cost: 5.5,
        transaction_date: "2026-01-15",
      })
      expect(res).toEqual(created)
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
  })

  it("surfaces errors", async () => {
    create.mockRejectedValue(new Error("Insufficient stock"))

    const { result } = renderHook(() => useStockInCreate("store1"), {
      wrapper: TestWrapper,
    })

    await act(async () => {
      try {
        await result.current.mutateAsync({
          product_id: "p1",
          supplier_id: "s1",
          quantity: 10,
          unit_cost: 5.5,
          transaction_date: "2026-01-15",
        })
      } catch {
        // expected
      }
    })

    await waitFor(() => expect(result.current.isError).toBe(true))
  })
})
