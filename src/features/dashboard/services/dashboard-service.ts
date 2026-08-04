import { endOfDay, startOfDay, subDays } from "date-fns"
import { dashboardRepo, type DashboardRpcParams } from "../repositories/dashboard-repo"
import { DEFAULT_DATE_RANGE_DAYS } from "../constants"
import { reportError } from "@/shared/lib/error-logger"
import type {
  DashboardFilters,
  DashboardRpcResult,
  DashboardSummary,
} from "../types"
import {
  buildNetMovement,
  buildStockInOutSeries,
  buildTransactionSeries,
  classifyStockLevels,
  computeInventorySummary,
  computeTodayStats,
  countByStatus,
  groupByCategory,
  groupBySupplier,
} from "../utils/aggregate"

function sanitize(filters: DashboardFilters): DashboardFilters {
  return {
    date_from: filters.date_from || undefined,
    date_to: filters.date_to || undefined,
    category_id: filters.category_id || undefined,
    supplier_id: filters.supplier_id || undefined,
    product_id: filters.product_id || undefined,
    status: filters.status && filters.status !== "all" ? filters.status : "all",
    search: filters.search || undefined,
  }
}

interface Bounds {
  rangeStart: Date
  rangeEnd: Date
  dateFrom: string
  dateTo: string
  todayStart: string
  todayEnd: string
}

function computeBounds(input: DashboardFilters, now: Date): Bounds {
  const todayStart = startOfDay(now).toISOString()
  const todayEnd = endOfDay(now).toISOString()

  const rangeStart = input.date_from
    ? startOfDay(new Date(input.date_from))
    : subDays(now, DEFAULT_DATE_RANGE_DAYS - 1)
  const rangeEnd = input.date_to
    ? endOfDay(new Date(input.date_to))
    : endOfDay(now)

  return {
    rangeStart,
    rangeEnd,
    dateFrom: startOfDay(rangeStart).toISOString(),
    dateTo: endOfDay(rangeEnd).toISOString(),
    todayStart,
    todayEnd,
  }
}

export const dashboardService = {
  async getSummary(
    storeId: string,
    filters: DashboardFilters,
  ): Promise<DashboardSummary> {
    const input = sanitize(filters)
    const bounds = computeBounds(input, new Date())

    try {
      return await dashboardService.getSummaryViaRpc(storeId, input, bounds)
    } catch (err) {
      // The RPC (migration 018) may not be applied yet — supabase-js then
      // returns PGRST202. Fall back to the original query path so the
      // dashboard works either way.
      if (process.env.NODE_ENV !== "production") {
        reportError(err, "warning", { context: "dashboard-rpc-fallback" })
      }
      return await dashboardService.getSummaryViaQueries(
        storeId,
        input,
        bounds,
      )
    }
  },

  async getSummaryViaRpc(
    storeId: string,
    input: DashboardFilters,
    bounds: Bounds,
  ): Promise<DashboardSummary> {
    const params: DashboardRpcParams = {
      p_status: input.status || "all",
      p_category_id: input.category_id ?? null,
      p_supplier_id: input.supplier_id ?? null,
      p_product_id: input.product_id ?? null,
      p_search: input.search ?? null,
      p_from: bounds.dateFrom,
      p_to: bounds.dateTo,
      p_today_from: bounds.todayStart,
      p_today_to: bounds.todayEnd,
      p_recent_limit: 5,
    }
    const result = await dashboardRepo.getDashboardSummary(storeId, params)
    return dashboardService.mapRpcResult(result, bounds)
  },

  mapRpcResult(result: DashboardRpcResult, bounds: Bounds): DashboardSummary {
    const inv = result.inventory_summary
    return {
      kpis: {
        total_products: result.product_count,
        total_categories: result.category_count,
        total_suppliers: result.supplier_count,
        current_inventory_qty: inv.total_quantity,
        stock_in_today: result.today.stock_in,
        stock_out_today: result.today.stock_out,
        low_stock_count: inv.low_stock.length,
        out_of_stock_count: inv.out_of_stock.length,
      },
      inventory: {
        total_quantity: inv.total_quantity,
        total_purchase_value: inv.total_purchase_value,
        total_selling_value: inv.total_selling_value,
        profit_potential: inv.profit_potential,
      },
      low_stock: inv.low_stock,
      out_of_stock: inv.out_of_stock,
      activity: result.recent,
      charts: {
        stock_in_vs_out: buildStockInOutSeries(
          result.range_txns,
          bounds.rangeStart,
          bounds.rangeEnd,
          "day",
        ),
        inventory_movement: buildNetMovement(
          result.range_txns,
          bounds.rangeStart,
          bounds.rangeEnd,
          "day",
        ),
        daily: buildTransactionSeries(
          result.range_txns,
          bounds.rangeStart,
          bounds.rangeEnd,
          "day",
        ),
        weekly: buildTransactionSeries(
          result.range_txns,
          bounds.rangeStart,
          bounds.rangeEnd,
          "week",
        ),
        monthly: buildTransactionSeries(
          result.range_txns,
          bounds.rangeStart,
          bounds.rangeEnd,
          "month",
        ),
        categories: result.categories,
        suppliers: result.suppliers,
        status: result.status,
      },
    }
  },

  async getSummaryViaQueries(
    storeId: string,
    input: DashboardFilters,
    bounds: Bounds,
  ): Promise<DashboardSummary> {
    const { rangeStart, rangeEnd, dateFrom, dateTo, todayStart, todayEnd } =
      bounds

    const [
      productCount,
      categoryCount,
      supplierCount,
      inventoryRows,
      todayTxns,
      rangeTxns,
      recentStockIn,
      recentStockOut,
      recentProducts,
      recentSuppliers,
      recentCategories,
      statuses,
    ] = await Promise.all([
      dashboardRepo.countProducts(storeId, input),
      dashboardRepo.countCategories(storeId),
      dashboardRepo.countSuppliers(storeId),
      dashboardRepo.getInventoryRows(storeId, input),
      dashboardRepo.getTodayTransactions(storeId, todayStart, todayEnd),
      dashboardRepo.getTransactionsByDate(storeId, dateFrom, dateTo, input),
      dashboardRepo.getRecentStockIn(storeId, 5),
      dashboardRepo.getRecentStockOut(storeId, 5),
      dashboardRepo.getRecentProducts(storeId, 5),
      dashboardRepo.getRecentSuppliers(storeId, 5),
      dashboardRepo.getRecentCategories(storeId, 5),
      dashboardRepo.getProductStatuses(storeId),
    ])

    const inventory = computeInventorySummary(inventoryRows)
    const { low_stock, out_of_stock } = classifyStockLevels(inventoryRows)
    const today = computeTodayStats(todayTxns)

    return {
      kpis: {
        total_products: productCount,
        total_categories: categoryCount,
        total_suppliers: supplierCount,
        current_inventory_qty: inventory.total_quantity,
        stock_in_today: today.stock_in_today,
        stock_out_today: today.stock_out_today,
        low_stock_count: low_stock.length,
        out_of_stock_count: out_of_stock.length,
      },
      inventory,
      low_stock,
      out_of_stock,
      activity: {
        stock_in: recentStockIn,
        stock_out: recentStockOut,
        products: recentProducts,
        suppliers: recentSuppliers,
        categories: recentCategories,
      },
      charts: {
        stock_in_vs_out: buildStockInOutSeries(
          rangeTxns,
          rangeStart,
          rangeEnd,
          "day",
        ),
        inventory_movement: buildNetMovement(
          rangeTxns,
          rangeStart,
          rangeEnd,
          "day",
        ),
        daily: buildTransactionSeries(rangeTxns, rangeStart, rangeEnd, "day"),
        weekly: buildTransactionSeries(rangeTxns, rangeStart, rangeEnd, "week"),
        monthly: buildTransactionSeries(rangeTxns, rangeStart, rangeEnd, "month"),
        categories: groupByCategory(inventoryRows),
        suppliers: groupBySupplier(inventoryRows),
        status: countByStatus(statuses),
      },
    }
  },

  async getProductOptions(storeId: string) {
    return dashboardRepo.getProductOptions(storeId)
  },
}
