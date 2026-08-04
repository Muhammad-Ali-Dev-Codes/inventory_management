"use client"

import { format } from "date-fns"
import { ArrowDownToLine, ArrowUpFromLine, ArrowRightLeft, RotateCcw, AlertTriangle, PenLine } from "lucide-react"
import { TransactionTypeBadge } from "./TransactionTypeBadge"
import { TransactionStatusBadge } from "./TransactionStatusBadge"
import type { TransactionWithRelations, TransactionType } from "../types"

const TYPE_ICONS: Record<TransactionType, React.ElementType> = {
  STOCK_IN: ArrowDownToLine,
  STOCK_OUT: ArrowUpFromLine,
  ADJUSTMENT: PenLine,
  TRANSFER: ArrowRightLeft,
  RETURN: RotateCcw,
  DAMAGE: AlertTriangle,
}

interface TransactionDetailProps {
  transaction: TransactionWithRelations
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="text-sm text-gray-500 dark:text-gray-400">{label}</dt>
      <dd className="text-right text-sm font-medium text-gray-900 dark:text-gray-100">{value}</dd>
    </div>
  )
}

export function TransactionDetail({ transaction }: TransactionDetailProps) {
  const Icon = TYPE_ICONS[transaction.type] ?? ArrowRightLeft
  const isIn = transaction.type === "STOCK_IN"

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400">
            <Icon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-mono text-lg font-semibold text-gray-900 dark:text-gray-100">
              {transaction.reference ?? "No reference"}
            </h2>
            <div className="mt-0.5 flex items-center gap-2">
              <TransactionTypeBadge type={transaction.type} />
              <TransactionStatusBadge status={transaction.status} />
            </div>
          </div>
        </div>

        <dl className="divide-y divide-gray-100 dark:divide-gray-800">
          <Row label="Product" value={transaction.product_name} />
          <Row label="SKU" value={transaction.product_sku || "—"} />
          <Row label="Category" value={transaction.category_name ?? "—"} />
          <Row label="Supplier" value={transaction.supplier_name ?? "—"} />
          <Row
            label="Quantity"
            value={
              <span className={isIn ? "text-success-600 dark:text-success-400" : "text-danger-600 dark:text-danger-400"}>
                {isIn ? "+" : "-"}
                {transaction.quantity}
              </span>
            }
          />
          <Row label="Inventory Before" value={transaction.inventory_before ?? "—"} />
          <Row label="Inventory After" value={transaction.inventory_after ?? "—"} />
        </dl>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900">
        <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">Details</h3>
        <dl className="divide-y divide-gray-100 dark:divide-gray-800">
          <Row
            label="Purchase Price"
            value={transaction.unit_cost > 0 ? `$${Number(transaction.unit_cost).toFixed(2)}` : "—"}
          />
          <Row
            label="Selling Price"
            value={transaction.selling_price > 0 ? `$${Number(transaction.selling_price).toFixed(2)}` : "—"}
          />
          <Row label="Reference" value={transaction.reference ?? "—"} />
          <Row label="Invoice Number" value={transaction.invoice_number ?? "—"} />
          <Row label="Received By" value={transaction.received_by ?? "—"} />
          <Row label="Sold By" value={transaction.sold_by ?? "—"} />
          <Row label="Customer" value={transaction.customer_name ?? "—"} />
          <Row label="Created By" value={transaction.created_by ?? "—"} />
          <Row
            label="Transaction Date"
            value={format(new Date(transaction.transaction_date), "MMM d, yyyy h:mm a")}
          />
          <Row
            label="Recorded At"
            value={format(new Date(transaction.created_at), "MMM d, yyyy h:mm a")}
          />
        </dl>
        {transaction.notes && (
          <div className="mt-4 rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Notes</p>
            <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">{transaction.notes}</p>
          </div>
        )}
      </div>
    </div>
  )
}
