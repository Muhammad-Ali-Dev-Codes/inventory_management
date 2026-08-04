import { describe, expect, it, vi, beforeEach } from "vitest"
import "@testing-library/jest-dom/vitest"
import { renderHook, waitFor, act } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import type { ReactNode } from "react"

vi.mock("../services/product-service", () => ({
  productService: {
    create: vi.fn(),
  },
}))

import { productService } from "../services/product-service"
import { useCreateProduct } from "../hooks/useCreateProduct"

function TestWrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

describe("useCreateProduct", () => {
  const create = vi.mocked(productService.create)

  beforeEach(() => {
    create.mockReset()
  })

  it("calls productService.create with storeId and input", async () => {
    create.mockResolvedValue({ id: "p1" } as never)

    const { result } = renderHook(() => useCreateProduct("store1"), {
      wrapper: TestWrapper,
    })

    const input = {
      name: "Test Product",
      sku: "TP-001",
      category_id: "c1",
      supplier_id: "s1",
      purchase_price: 10,
      selling_price: 20,
      unit: "pcs",
      min_stock: 5,
    }

    await act(async () => {
      await result.current.mutateAsync(input)
    })

    expect(create).toHaveBeenCalledWith("store1", input)
  })

  it("returns the created product on success", async () => {
    const created = { id: "p1", name: "Test Product" }
    create.mockResolvedValue(created as never)

    const { result } = renderHook(() => useCreateProduct("store1"), {
      wrapper: TestWrapper,
    })

    await act(async () => {
      const res = await result.current.mutateAsync({
        name: "Test Product",
        sku: "TP-001",
        category_id: "c1",
        supplier_id: "s1",
        purchase_price: 10,
        selling_price: 20,
        unit: "pcs",
        min_stock: 5,
      })
      expect(res).toEqual(created)
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
  })

  it(" surfaces errors", async () => {
    create.mockRejectedValue(new Error("SKU already exists"))

    const { result } = renderHook(() => useCreateProduct("store1"), {
      wrapper: TestWrapper,
    })

    await act(async () => {
      try {
        await result.current.mutateAsync({
          name: "Test",
          sku: "DUP",
          category_id: "c1",
          supplier_id: "s1",
          purchase_price: 10,
          selling_price: 20,
          unit: "pcs",
          min_stock: 0,
        })
      } catch {
        // expected
      }
    })

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(result.current.error).toBeInstanceOf(Error)
  })
})
