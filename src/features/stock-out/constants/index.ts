import type { StockOutFilters } from "../types"

export const PAGE_SIZE = 20

export const DEFAULT_FILTERS: StockOutFilters = {
  search: "",
  page: 1,
  pageSize: PAGE_SIZE,
}

export const stockOutKeys = {
  all: ["stock-out"] as const,
  lists: () => [...stockOutKeys.all, "list"] as const,
  list: (filters: StockOutFilters) => [...stockOutKeys.lists(), filters] as const,
  details: () => [...stockOutKeys.all, "detail"] as const,
  detail: (id: string) => [...stockOutKeys.details(), id] as const,
  available: (productId: string) => [...stockOutKeys.all, "available", productId] as const,
}
