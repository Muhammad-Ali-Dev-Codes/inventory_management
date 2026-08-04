"use client"

import Link from "next/link"
import { format } from "date-fns"
import { TransactionTypeBadge } from "./TransactionTypeBadge"
import { TransactionStatusBadge } from "./TransactionStatusBadge"
import type { TransactionWithRelations } from "../types"

interface TransactionsTableProps {
  data: TransactionWithRelations[]
}

export function TransactionsTable({ data }: TransactionsTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
            <th scope="col" className="sticky top-0 px-4 py-3 font-medium">Reference</th>
            <th scope="col" className="px-4 py-3 font-medium">Type</th>
            <th scope="col" className="px-4 py-3 font-medium">Product</th>
            <th scope="col" className="px-4 py-3 font-medium">Category</th>
            <th scope="col" className="px-4 py-3 font-medium">Supplier</th>
            <th scope="col" className="px-4 py-3 text-right font-medium">Qty</th>
            <th scope="col" className="px-4 py-3 text-right font-medium">Before</th>
            <th scope="col" className="px-4 py-3 text-right font-medium">After</th>
            <th scope="col" className="px-4 py-3 font-medium">Date</th>
            <th scope="col" className="px-4 py-3 font-medium">Status</th>
            <th scope="col" className="px-4 py-3 font-medium" />
          </tr>
        </thead>
        <tbody>
          {data.length === 0 && (
            <tr>
              <td colSpan={11} className="py-12 text-center text-gray-400 dark:text-gray-500">
                No transactions found
              </td>
            </tr>
          )}
          {data.map((row) => (
            <tr key={row.id} className="border-b border-gray-100 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800/50">
              <td className="px-4 py-3 font-mono text-xs text-gray-700 dark:text-gray-300">
                {row.reference ?? "—"}
              </td>
              <td className="px-4 py-3">
                <TransactionTypeBadge type={row.type} />
              </td>
              <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">
                <Link href={`/transactions/${row.id}`} className="hover:text-blue-600 dark:hover:text-blue-400">
                  {row.product_name}
                </Link>
              </td>
              <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{row.category_name ?? "—"}</td>
              <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{row.supplier_name ?? "—"}</td>
              <td className="px-4 py-3 text-right font-medium text-gray-900 dark:text-gray-100">
                {row.type === "STOCK_IN" ? "+" : "-"}
                {row.quantity}
              </td>
              <td className="px-4 py-3 text-right text-gray-500 dark:text-gray-400">
                {row.inventory_before ?? "—"}
              </td>
              <td className="px-4 py-3 text-right text-gray-500 dark:text-gray-400">
                {row.inventory_after ?? "—"}
              </td>
              <td className="px-4 py-3 text-gray-500 dark:text-gray-400">
                {format(new Date(row.created_at), "MMM d, HH:mm")}
              </td>
              <td className="px-4 py-3">
                <TransactionStatusBadge status={row.status} />
              </td>
              <td className="px-4 py-3 text-right">
                <Link
                  href={`/transactions/${row.id}`}
                  className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                >
                  View
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
