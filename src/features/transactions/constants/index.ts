import type { TransactionFilters } from "../types"

export const PAGE_SIZE = 20

export const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "created_at:desc", label: "Newest First" },
  { value: "created_at:asc", label: "Oldest First" },
  { value: "product_name:asc", label: "Product A-Z" },
  { value: "quantity:desc", label: "Quantity (High-Low)" },
  { value: "type:asc", label: "Transaction Type" },
  { value: "transaction_date:desc", label: "Date (Newest)" },
]

export const DEFAULT_FILTERS: TransactionFilters = {
  search: "",
  category_id: "",
  supplier_id: "",
  type: "",
  status: "",
  date_from: "",
  date_to: "",
  sortBy: "created_at",
  sortOrder: "desc",
  page: 1,
  pageSize: PAGE_SIZE,
}

export const transactionsKeys = {
  all: ["transactions"] as const,
  lists: () => [...transactionsKeys.all, "list"] as const,
  list: (filters: TransactionFilters) =>
    [...transactionsKeys.lists(), filters] as const,
  details: () => [...transactionsKeys.all, "detail"] as const,
  detail: (id: string) => [...transactionsKeys.details(), id] as const,
}
