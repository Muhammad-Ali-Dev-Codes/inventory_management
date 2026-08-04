"use client"

import {
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts"

export interface DonutChartProps {
  data: { label: string; value: number }[]
  colors?: readonly string[]
  height?: number
}

export function DonutChart({
  data,
  colors,
  height = 260,
}: DonutChartProps) {
  const palette = colors ?? [
    "#6366f1",
    "#10b981",
    "#f59e0b",
    "#f43f5e",
    "#06b6d4",
    "#8b5cf6",
    "#84cc16",
    "#f97316",
  ]

  return (
    <div style={{ width: "100%", height }} role="img" aria-label="Donut chart">
      <ResponsiveContainer width="100%" height="100%">
        <RechartsPieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="label"
            innerRadius="55%"
            outerRadius="85%"
            paddingAngle={2}
            stroke="none"
          >
            {data.map((_, i) => (
              <Cell key={i} fill={palette[i % palette.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              borderRadius: 8,
              border: "1px solid #e5e7eb",
              fontSize: 12,
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
        </RechartsPieChart>
      </ResponsiveContainer>
    </div>
  )
}
