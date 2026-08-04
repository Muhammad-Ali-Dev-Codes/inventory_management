import type { DashboardFilters } from "../types"

export const CHART_COLORS = {
  stock_in: "#10b981",
  stock_out: "#f43f5e",
  net: "#6366f1",
  primary: "#6366f1",
  category: ["#6366f1", "#10b981", "#f59e0b", "#f43f5e", "#06b6d4", "#8b5cf6", "#84cc16", "#f97316"],
} as const

export const STATUS_OPTIONS = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "Archived", value: "archived" },
] as const

export const DEFAULT_FILTERS: DashboardFilters = {
  status: "all",
}

export const DEFAULT_DATE_RANGE_DAYS = 30

export const dashboardKeys = {
  all: ["dashboard"],
  summary: (filters: DashboardFilters) => [...dashboardKeys.all, "summary", filters],
  options: () => [...dashboardKeys.all, "options"],
} as const
