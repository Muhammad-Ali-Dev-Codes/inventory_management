import { describe, expect, it, vi, beforeEach } from "vitest"
import "@testing-library/jest-dom/vitest"
import { renderHook, waitFor, act } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import type { ReactNode } from "react"

vi.mock("../services/product-service", () => ({
  productService: {
    delete: vi.fn(),
  },
}))

import { productService } from "../services/product-service"
import { useDeleteProduct } from "../hooks/useDeleteProduct"

function TestWrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

describe("useDeleteProduct", () => {
  const deleteProduct = vi.mocked(productService.delete)

  beforeEach(() => {
    deleteProduct.mockReset()
  })

  it("calls productService.delete with storeId and id", async () => {
    deleteProduct.mockResolvedValue({ success: true, blocked: false })

    const { result } = renderHook(() => useDeleteProduct("store1"), {
      wrapper: TestWrapper,
    })

    await act(async () => {
      await result.current.mutateAsync("product-1")
    })

    expect(deleteProduct).toHaveBeenCalledWith("store1", "product-1")
  })

  it("calls onSuccess callback when delete succeeds", async () => {
    deleteProduct.mockResolvedValue({ success: true, blocked: false })
    const onSuccess = vi.fn()

    const { result } = renderHook(
      () => useDeleteProduct("store1", { onSuccess }),
      { wrapper: TestWrapper },
    )

    await act(async () => {
      await result.current.mutateAsync("product-1")
    })

    expect(onSuccess).toHaveBeenCalled()
  })

  it("calls onError callback when delete is blocked", async () => {
    deleteProduct.mockResolvedValue({
      success: false,
      blocked: true,
      warning: "Product has stock",
    })
    const onError = vi.fn()
    const onSuccess = vi.fn()

    const { result } = renderHook(
      () => useDeleteProduct("store1", { onError, onSuccess }),
      { wrapper: TestWrapper },
    )

    await act(async () => {
      await result.current.mutateAsync("product-1")
    })

    expect(onError).toHaveBeenCalledWith("Product has stock")
    expect(onSuccess).not.toHaveBeenCalled()
  })
})
