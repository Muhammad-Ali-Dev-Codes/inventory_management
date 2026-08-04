"use client"

import Link from "next/link"
import { format } from "date-fns"
import type { StockOutWithProduct } from "../types"

interface StockOutTableProps {
  data: StockOutWithProduct[]
}

export function StockOutTable({ data }: StockOutTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 text-left text-gray-500">
            <th scope="col" className="pb-3 font-medium">Date</th>
            <th scope="col" className="pb-3 font-medium">Product</th>
            <th scope="col" className="pb-3 font-medium">SKU</th>
            <th scope="col" className="pb-3 font-medium text-right">Qty</th>
            <th scope="col" className="pb-3 font-medium text-right">Price</th>
            <th scope="col" className="pb-3 font-medium text-right">Total</th>
            <th scope="col" className="pb-3 font-medium">Customer</th>
            <th scope="col" className="pb-3 font-medium">Reference</th>
            <th scope="col" className="pb-3 font-medium">Sold By</th>
            <th scope="col" className="pb-3 font-medium" />
          </tr>
        </thead>
        <tbody>
          {data.length === 0 && (
            <tr>
              <td colSpan={10} className="py-12 text-center text-gray-400">
                No stock-out records found
              </td>
            </tr>
          )}
          {data.map((row) => (
            <tr
              key={row.id}
              className="border-b border-gray-100 hover:bg-gray-50"
            >
              <td className="py-3">
                {format(new Date(row.created_at), "MMM d, yyyy h:mm a")}
              </td>
              <td className="py-3 font-medium text-gray-900">
                <Link
                  href={`/stock-out/${row.id}`}
                  className="hover:text-blue-600"
                >
                  {row.product_name}
                </Link>
              </td>
              <td className="py-3 text-gray-500">{row.product_sku}</td>
              <td className="py-3 text-right">{row.quantity}</td>
              <td className="py-3 text-right">
                ${Number(row.selling_price).toFixed(2)}
              </td>
              <td className="py-3 text-right font-medium">
                ${(Number(row.quantity) * Number(row.selling_price)).toFixed(2)}
              </td>
              <td className="py-3 text-gray-500">{row.customer_name ?? "—"}</td>
              <td className="py-3 text-gray-500">{row.reference ?? "—"}</td>
              <td className="py-3 text-gray-500">{row.sold_by ?? "—"}</td>
              <td className="py-3 text-right">
                <Link
                  href={`/stock-out/${row.id}`}
                  className="text-blue-600 hover:underline text-xs"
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
