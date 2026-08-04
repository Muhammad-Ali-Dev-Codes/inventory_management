"use client"

import { format } from "date-fns"
import type { StockInWithProduct } from "../types"

interface StockInDetailProps {
  transaction: StockInWithProduct
}

export function StockInDetail({ transaction }: StockInDetailProps) {
  const rows: [string, string][] = [
    ["Transaction Date", format(new Date(transaction.transaction_date), "MMM d, yyyy h:mm a")],
    ["Product", transaction.product_name],
    ["SKU", transaction.product_sku],
    ["Supplier", transaction.supplier_name ?? "—"],
    ["Quantity Received", String(transaction.quantity)],
    ["Unit Cost", `$${Number(transaction.unit_cost).toFixed(2)}`],
    ["Total Cost", `$${(Number(transaction.quantity) * Number(transaction.unit_cost)).toFixed(2)}`],
    ["Reference Number", transaction.reference ?? "—"],
    ["Invoice Number", transaction.invoice_number ?? "—"],
    ["Received By", transaction.received_by ?? "—"],
    ["Notes", transaction.notes ?? "—"],
    ["Created At", format(new Date(transaction.created_at), "MMM d, yyyy h:mm a")],
  ]

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <dl className="grid sm:grid-cols-2 gap-x-8 gap-y-4">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              {label}
            </dt>
            <dd className="mt-1 text-sm text-gray-900">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
