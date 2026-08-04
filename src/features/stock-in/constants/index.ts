import type { StockInFilters } from "../types"

export const PAGE_SIZE = 20

export const DEFAULT_FILTERS: StockInFilters = {
  search: "",
  page: 1,
  pageSize: PAGE_SIZE,
}

export const stockInKeys = {
  all: ["stock-in"] as const,
  lists: () => [...stockInKeys.all, "list"] as const,
  list: (filters: StockInFilters) => [...stockInKeys.lists(), filters] as const,
  details: () => [...stockInKeys.all, "detail"] as const,
  detail: (id: string) => [...stockInKeys.details(), id] as const,
}
