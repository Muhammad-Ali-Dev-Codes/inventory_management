import { Card, CardBody, CardHeader } from "@/shared/ui/Card"
import { EmptyState } from "@/shared/ui/EmptyState"
import { BarChart3 } from "lucide-react"

interface ChartCardProps {
  title: string
  subtitle?: string
  empty?: boolean
  emptyMessage?: string
  children: React.ReactNode
  className?: string
}

export function ChartCard({
  title,
  subtitle,
  empty,
  emptyMessage = "No data for the selected filters.",
  children,
  className,
}: ChartCardProps) {
  return (
    <Card className={className}>
      <CardHeader title={title} />
      <CardBody>
        {empty ? (
          <EmptyState
            icon={BarChart3}
            title="No data"
            description={emptyMessage}
          />
        ) : (
          children
        )}
      </CardBody>
      {subtitle && (
        <p className="px-6 pb-4 -mt-2 text-xs text-gray-500">{subtitle}</p>
      )}
    </Card>
  )
}
