export { OverviewCards } from "./components/OverviewCards"
export { InventorySummary } from "./components/InventorySummary"
export { RecentActivity } from "./components/RecentActivity"
export { LowStockWidget } from "./components/LowStockWidget"
export { QuickActions } from "./components/QuickActions"
export { DashboardFilters } from "./components/DashboardFilters"
export { ChartsSection } from "./components/ChartsSection"
export { useDashboard } from "./hooks/useDashboard"
export { useDashboardOptions } from "./hooks/useDashboardOptions"
export { useDashboardRealtime } from "./hooks/useDashboardRealtime"
export { dashboardService } from "./services/dashboard-service"
export { dashboardRepo } from "./repositories/dashboard-repo"
export type {
  DashboardSummary,
  KpiData,
  InventorySummary as InventorySummaryType,
  LowStockItem,
  RecentActivity as RecentActivityType,
  DashboardCharts,
  ChartPoint,
  DualChartPoint,
  TimeGranularity,
} from "./types"
