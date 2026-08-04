import Link from "next/link"
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Package,
  Truck,
  Tags,
  ChevronRight,
} from "lucide-react"
import { Card, CardBody, CardHeader } from "@/shared/ui/Card"
import { Badge } from "@/shared/ui/Badge"
import { formatDateTime, formatRelative } from "../utils/format"
import type {
  RecentActivity as Activity,
  RecentEntity,
  RecentStockIn,
  RecentStockOut,
} from "../types"

interface RecentActivityProps {
  activity: Activity
}

function ListItem({
  title,
  meta,
  href,
}: {
  title: string
  meta: string
  href: string
}) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 transition-colors hover:bg-gray-50"
    >
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-gray-900">{title}</p>
        <p className="truncate text-xs text-gray-500">{meta}</p>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-gray-300" />
    </Link>
  )
}

interface ListBlockProps<T> {
  title: string
  icon: React.ElementType
  href: string
  actionLabel: string
  items: T[]
  renderTitle: (item: T) => string
  renderMeta: (item: T) => string
}

function ListBlock<T>({
  title,
  icon: Icon,
  href,
  actionLabel,
  items,
  renderTitle,
  renderMeta,
}: ListBlockProps<T>) {
  return (
    <Card className="min-w-0">
      <CardHeader
        title={title}
        action={
          <Link
            href={href}
            className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700"
          >
            <Icon className="h-3.5 w-3.5" />
            {actionLabel}
          </Link>
        }
      />
      <CardBody className="p-3">
        {items.length === 0 ? (
          <p className="px-2 py-6 text-center text-sm text-gray-500">
            Nothing here yet.
          </p>
        ) : (
          <ul className="divide-y divide-gray-50">
            {items.map((item, i) => (
              <li key={i}>
                <ListItem
                  title={renderTitle(item)}
                  meta={renderMeta(item)}
                  href={href}
                />
              </li>
            ))}
          </ul>
        )}
      </CardBody>
    </Card>
  )
}

function stockInMeta(item: RecentStockIn): string {
  return `+${item.quantity} · ${item.reference ?? "—"} · ${formatRelative(item.created_at)}`
}

function stockOutMeta(item: RecentStockOut): string {
  return `-${item.quantity} · ${formatRelative(item.created_at)}`
}

function entityMeta(item: RecentEntity): string {
  return formatDateTime(item.created_at)
}

export function RecentActivity({ activity }: RecentActivityProps) {
  return (
    <section aria-label="Recent activity">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-base font-semibold text-gray-900">
            Recent Activity
          </span>
          <Badge variant="info">Latest 5</Badge>
        </div>
        <Link
          href="/transactions"
          className="text-xs font-medium text-brand-600 hover:text-brand-700"
        >
          View history →
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <ListBlock<RecentStockIn>
          title="Stock In"
          icon={ArrowDownToLine}
          href="/stock-in"
          actionLabel="Stock In"
          items={activity.stock_in}
          renderTitle={(item) => item.product_name || "Unknown product"}
          renderMeta={stockInMeta}
        />
        <ListBlock<RecentStockOut>
          title="Stock Out"
          icon={ArrowUpFromLine}
          href="/stock-out"
          actionLabel="Stock Out"
          items={activity.stock_out}
          renderTitle={(item) => item.product_name || "Unknown product"}
          renderMeta={stockOutMeta}
        />
        <div className="grid grid-cols-1 gap-4">
          <ListBlock<RecentEntity>
            title="New Products"
            icon={Package}
            href="/products"
            actionLabel="Products"
            items={activity.products}
            renderTitle={(item) => item.name}
            renderMeta={entityMeta}
          />
          <div className="grid grid-cols-2 gap-4">
            <ListBlock<RecentEntity>
              title="Suppliers"
              icon={Truck}
              href="/suppliers"
              actionLabel="View"
              items={activity.suppliers}
              renderTitle={(item) => item.name}
              renderMeta={entityMeta}
            />
            <ListBlock<RecentEntity>
              title="Categories"
              icon={Tags}
              href="/categories"
              actionLabel="View"
              items={activity.categories}
              renderTitle={(item) => item.name}
              renderMeta={entityMeta}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
