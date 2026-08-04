"use client"

import { format } from "date-fns"
import type { StockOutWithProduct } from "../types"

interface StockOutDetailProps {
  transaction: StockOutWithProduct
}

export function StockOutDetail({ transaction }: StockOutDetailProps) {
  const rows: [string, string][] = [
    ["Date", format(new Date(transaction.created_at), "MMM d, yyyy h:mm a")],
    ["Product", transaction.product_name],
    ["SKU", transaction.product_sku],
    ["Barcode", transaction.product_barcode ?? "—"],
    ["Quantity Sold", String(transaction.quantity)],
    ["Selling Price", `$${Number(transaction.selling_price).toFixed(2)}`],
    ["Total", `$${(Number(transaction.quantity) * Number(transaction.selling_price)).toFixed(2)}`],
    ["Reference Number", transaction.reference ?? "—"],
    ["Customer Name", transaction.customer_name ?? "—"],
    ["Sold By", transaction.sold_by ?? "—"],
    ["Notes", transaction.notes ?? "—"],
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
