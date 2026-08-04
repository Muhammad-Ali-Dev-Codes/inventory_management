import type { InventoryFilters } from "../types"

export const PAGE_SIZE = 20

export const INVENTORY_STATUS_OPTIONS = [
  { label: "All", value: "all" },
  { label: "In Stock", value: "in_stock" },
  { label: "Low Stock", value: "low_stock" },
  { label: "Out of Stock", value: "out_of_stock" },
  { label: "Archived", value: "archived" },
] as const

export const SORT_OPTIONS = [
  { label: "Product Name", value: "name" },
  { label: "Quantity", value: "quantity" },
  { label: "Last Updated", value: "updated_at" },
] as const

export const DEFAULT_FILTERS: InventoryFilters = {
  search: "",
  status: "all",
  sort_by: "name",
  sort_order: "asc",
  page: 1,
  pageSize: PAGE_SIZE,
}

export const inventoryKeys = {
  all: ["inventory"] as const,
  lists: () => [...inventoryKeys.all, "list"] as const,
  list: (filters: InventoryFilters) => [...inventoryKeys.lists(), filters] as const,
  details: () => [...inventoryKeys.all, "detail"] as const,
  detail: (productId: string) => [...inventoryKeys.details(), productId] as const,
}
