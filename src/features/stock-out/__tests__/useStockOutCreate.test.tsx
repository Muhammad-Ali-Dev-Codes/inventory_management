import { describe, expect, it, vi, beforeEach } from "vitest"
import "@testing-library/jest-dom/vitest"
import { renderHook, act, waitFor } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import type { ReactNode } from "react"

vi.mock("../services/stock-out-service", () => ({
  stockOutService: {
    create: vi.fn(),
  },
}))

import { stockOutService } from "../services/stock-out-service"
import { useStockOutCreate } from "../hooks/useStockOutCreate"

function TestWrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

describe("useStockOutCreate", () => {
  const create = vi.mocked(stockOutService.create)

  beforeEach(() => {
    create.mockReset()
  })

  it("calls stockOutService.create with storeId and input", async () => {
    create.mockResolvedValue({ id: "t1" } as never)

    const { result } = renderHook(() => useStockOutCreate("store1"), {
      wrapper: TestWrapper,
    })

    const input = {
      product_id: "p1",
      quantity: 5,
      selling_price: 25.0,
    }

    await act(async () => {
      await result.current.mutateAsync(input)
    })

    expect(create).toHaveBeenCalledWith("store1", input)
  })

  it("returns the created transaction on success", async () => {
    const created = { id: "t1", type: "STOCK_OUT" }
    create.mockResolvedValue(created as never)

    const { result } = renderHook(() => useStockOutCreate("store1"), {
      wrapper: TestWrapper,
    })

    await act(async () => {
      const res = await result.current.mutateAsync({
        product_id: "p1",
        quantity: 5,
        selling_price: 25.0,
      })
      expect(res).toEqual(created)
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
  })

  it("surfaces errors", async () => {
    create.mockRejectedValue(new Error("Insufficient stock"))

    const { result } = renderHook(() => useStockOutCreate("store1"), {
      wrapper: TestWrapper,
    })

    await act(async () => {
      try {
        await result.current.mutateAsync({
          product_id: "p1",
          quantity: 5,
          selling_price: 25.0,
        })
      } catch {
        // expected
      }
    })

    await waitFor(() => expect(result.current.isError).toBe(true))
  })
})
