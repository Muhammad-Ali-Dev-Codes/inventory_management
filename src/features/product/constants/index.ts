import type { ProductFilters } from "../types"

export const PAGE_SIZE = 20

export const PRODUCT_UNITS = ["pcs", "kg", "g", "L", "ml", "box", "case", "pair", "pack"] as const

export const STATUS_OPTIONS = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "Archived", value: "archived" },
] as const

export const SORT_OPTIONS = [
  { label: "Name", value: "name" },
  { label: "SKU", value: "sku" },
  { label: "Price", value: "selling_price" },
  { label: "Created", value: "created_at" },
  { label: "Updated", value: "updated_at" },
] as const

export const DEFAULT_FILTERS: ProductFilters = {
  search: "",
  status: "all",
  category_id: "",
  supplier_id: "",
  sort_by: "name",
  sort_order: "asc",
  page: 1,
  pageSize: PAGE_SIZE,
}

export const productKeys = {
  all: ["products"] as const,
  lists: () => [...productKeys.all, "list"] as const,
  list: (filters: ProductFilters) => [...productKeys.lists(), filters] as const,
  details: () => [...productKeys.all, "detail"] as const,
  detail: (id: string) => [...productKeys.details(), id] as const,
  options: (storeId: string) => [...productKeys.all, "options", storeId] as const,
}
