"use client"

import { ChartCard, BarChart, LineChart, DonutChart } from "./charts"
import { CHART_COLORS } from "../constants"
import type { ChartPoint, DashboardCharts, DualChartPoint } from "../types"

interface ChartsSectionProps {
  charts: DashboardCharts
}

function isAllZero(points: ChartPoint[]): boolean {
  return points.length === 0 || points.every((p) => p.value === 0)
}

function isAllZeroDual(points: DualChartPoint[]): boolean {
  return (
    points.length === 0 ||
    points.every((p) => p.stock_in === 0 && p.stock_out === 0)
  )
}

export function ChartsSection({ charts }: ChartsSectionProps) {
  return (
    <section aria-label="Charts">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard
          title="Stock In vs Stock Out"
          className="lg:col-span-2"
          empty={isAllZeroDual(charts.stock_in_vs_out)}
          emptyMessage="No stock movement in this period."
        >
          <BarChart
            data={charts.stock_in_vs_out}
            xKey="label"
            series={[
              { key: "stock_in", name: "Stock In", color: CHART_COLORS.stock_in },
              { key: "stock_out", name: "Stock Out", color: CHART_COLORS.stock_out },
            ]}
          />
        </ChartCard>

        <ChartCard
          title="Category Distribution"
          empty={charts.categories.length === 0}
          emptyMessage="No inventory data by category."
        >
          <DonutChart data={charts.categories} colors={CHART_COLORS.category} />
        </ChartCard>

        <ChartCard
          title="Inventory Movement (Net)"
          className="lg:col-span-2"
          empty={isAllZero(charts.inventory_movement)}
          emptyMessage="No inventory movement in this period."
        >
          <LineChart
            data={charts.inventory_movement}
            xKey="label"
            series={[{ key: "value", name: "Net", color: CHART_COLORS.net }]}
          />
        </ChartCard>

        <ChartCard
          title="Supplier Distribution"
          empty={charts.suppliers.length === 0}
          emptyMessage="No inventory data by supplier."
        >
          <DonutChart data={charts.suppliers} colors={CHART_COLORS.category} />
        </ChartCard>

        <ChartCard
          title="Daily Transactions"
          empty={isAllZero(charts.daily)}
          emptyMessage="No transactions in this period."
        >
          <BarChart
            data={charts.daily}
            xKey="label"
            series={[{ key: "value", name: "Transactions", color: CHART_COLORS.primary }]}
          />
        </ChartCard>

        <ChartCard
          title="Weekly Transactions"
          empty={isAllZero(charts.weekly)}
          emptyMessage="No transactions in this period."
        >
          <BarChart
            data={charts.weekly}
            xKey="label"
            series={[{ key: "value", name: "Transactions", color: CHART_COLORS.primary }]}
          />
        </ChartCard>

        <ChartCard
          title="Monthly Transactions"
          empty={isAllZero(charts.monthly)}
          emptyMessage="No transactions in this period."
        >
          <BarChart
            data={charts.monthly}
            xKey="label"
            series={[{ key: "value", name: "Transactions", color: CHART_COLORS.primary }]}
          />
        </ChartCard>

        <ChartCard
          title="Products by Status"
          empty={charts.status.length === 0}
          emptyMessage="No products yet."
        >
          <DonutChart data={charts.status} colors={CHART_COLORS.category} />
        </ChartCard>
      </div>
    </section>
  )
}
