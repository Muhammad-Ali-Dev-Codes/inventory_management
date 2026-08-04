"use client"

import Link from "next/link"
import { Table, type Column } from "@/shared/ui/Table"
import { Pagination } from "@/shared/ui/Pagination"
import { InventoryStatusBadge } from "./InventoryStatusBadge"
import type { InventoryWithProduct } from "../types"

interface InventoryTableProps {
  items: InventoryWithProduct[]
  total: number
  page: number
  pageSize: number
  pageCount: number
  onPageChange: (page: number) => void
}

export function InventoryTable({
  items,
  total,
  page,
  pageSize,
  pageCount,
  onPageChange,
}: InventoryTableProps) {
  const columns: Column<InventoryWithProduct>[] = [
    {
      key: "product_name",
      label: "Product",
      render: (item) => (
        <Link
          href={`/inventory/${item.product_id}`}
          className="text-sm font-medium text-gray-900 hover:text-brand-600 transition-colors"
        >
          {item.product_name}
        </Link>
      ),
    },
    {
      key: "product_sku",
      label: "SKU",
      render: (item) => (
        <span className="text-sm text-gray-500 font-mono">{item.product_sku}</span>
      ),
    },
    {
      key: "category_name",
      label: "Category",
      render: (item) => (
        <span className="text-sm text-gray-500">{item.category_name ?? "\u2014"}</span>
      ),
    },
    {
      key: "quantity",
      label: "Stock",
      align: "right",
      render: (item) => (
        <span className="text-sm font-medium tabular-nums text-gray-900">
          {item.quantity} {item.product_unit}
        </span>
      ),
    },
    {
      key: "product_min_stock",
      label: "Min",
      align: "right",
      render: (item) => (
        <span className="text-sm text-gray-500">{item.product_min_stock}</span>
      ),
    },
    {
      key: "inventory_status",
      label: "Status",
      render: (item) => <InventoryStatusBadge status={item.inventory_status} />,
    },
  ]

  return (
    <div>
      <Table
        columns={columns}
        data={items}
        keyExtractor={(item) => item.id}
        emptyTitle="No inventory records found"
        emptyDescription="Products with no stock levels will appear here."
      />
      <Pagination
        currentPage={page}
        totalPages={pageCount}
        totalItems={total}
        pageSize={pageSize}
        onPageChange={onPageChange}
      />
    </div>
  )
}
