"use client"

import Link from "next/link"
import { Archive, Barcode, Edit, QrCode, RotateCcw, Trash2 } from "lucide-react"
import { Table, type Column } from "@/shared/ui/Table"
import { Pagination } from "@/shared/ui/Pagination"
import { ProductStatusBadge } from "./ProductStatusBadge"
import type { ProductWithRelations } from "../types"

interface ProductTableProps {
  products: ProductWithRelations[]
  total: number
  page: number
  pageSize: number
  pageCount: number
  error?: string | null
  sortKey?: string
  sortDirection?: "asc" | "desc"
  onSort?: (key: string) => void
  onRetry?: () => void
  onPageChange: (page: number) => void
  onArchive: (product: ProductWithRelations) => void
  onRestore?: (product: ProductWithRelations) => void
  onDelete?: (product: ProductWithRelations) => void
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price)
}

export function ProductTable({
  products,
  total,
  page,
  pageSize,
  pageCount,
  error,
  sortKey,
  sortDirection,
  onSort,
  onRetry,
  onPageChange,
  onArchive,
  onRestore,
  onDelete,
}: ProductTableProps) {
  const columns: Column<ProductWithRelations>[] = [
    {
      key: "name",
      label: "Product",
      sortable: true,
      render: (p) => (
        <Link
          href={`/products/${p.id}`}
          className="text-sm font-medium text-gray-900 hover:text-brand-600 transition-colors"
        >
          {p.name}
        </Link>
      ),
    },
    {
      key: "sku",
      label: "SKU",
      render: (p) => (
        <span className="text-sm text-gray-500 font-mono">{p.sku}</span>
      ),
    },
    {
      key: "barcode",
      label: "Barcode",
      render: (p) => (
        <span className="inline-flex items-center gap-1.5 text-sm text-gray-500 font-mono">
          {p.barcode ? (
            <Barcode className="h-3.5 w-3.5 text-gray-400" />
          ) : p.qr_code ? (
            <QrCode className="h-3.5 w-3.5 text-gray-400" />
          ) : null}
          {p.barcode ?? "—"}
        </span>
      ),
    },
    {
      key: "category_name",
      label: "Category",
      render: (p) => (
        <span className="text-sm text-gray-500">
          {p.category_name ?? "—"}
        </span>
      ),
    },
    {
      key: "supplier_name",
      label: "Supplier",
      render: (p) => (
        <span className="text-sm text-gray-500">
          {p.supplier_name ?? "—"}
        </span>
      ),
    },
    {
      key: "selling_price",
      label: "Price",
      sortable: true,
      align: "right",
      render: (p) => (
        <span className="text-sm font-medium text-gray-900">
          {formatPrice(p.selling_price)}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (p) => <ProductStatusBadge status={p.status} />,
    },
    {
      key: "actions",
      label: "Actions",
      align: "right",
      render: (p) => (
        <div className="flex items-center justify-end gap-1">
          {p.status === "archived" && onRestore ? (
            <button
              type="button"
              onClick={() => onRestore(p)}
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-gray-400 hover:text-brand-600 hover:bg-gray-100 transition-colors"
              aria-label={`Reactivate ${p.name}`}
              title="Reactivate"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onArchive(p)}
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-gray-400 hover:text-amber-600 hover:bg-amber-50 transition-colors"
              aria-label={`Archive ${p.name}`}
              title="Archive"
            >
              <Archive className="h-4 w-4" />
            </button>
          )}
          <Link
            href={`/products/${p.id}/edit`}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            aria-label={`Edit ${p.name}`}
          >
            <Edit className="h-4 w-4" />
          </Link>
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(p)}
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
              aria-label={`Delete ${p.name}`}
              title="Delete permanently"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div>
      <Table
        columns={columns}
        data={products}
        keyExtractor={(p) => p.id}
        isLoading={false}
        error={error}
        onRetry={onRetry}
        onSort={onSort}
        sortKey={sortKey}
        sortDirection={sortDirection}
        emptyTitle="No products found"
        emptyDescription="Try adjusting your search or filters."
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
