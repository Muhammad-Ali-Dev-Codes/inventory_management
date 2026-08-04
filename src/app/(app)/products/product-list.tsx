"use client"

import { useState, useDeferredValue, useCallback, useMemo } from "react"
import Link from "next/link"
import { Plus, Search } from "lucide-react"
import { useStoreId } from "@/shared/hooks"
import { useProducts } from "@/features/product/hooks/useProducts"
import { useArchiveProduct } from "@/features/product/hooks/useArchiveProduct"
import { useRestoreProduct } from "@/features/product/hooks/useRestoreProduct"
import { useDeleteProduct } from "@/features/product/hooks/useDeleteProduct"
import { useCategories } from "@/features/categories/hooks/useCategories"
import { useSuppliers } from "@/features/suppliers/hooks/useSuppliers"
import { ProductTable } from "@/features/product/components/ProductTable"
import { ProductEmptyState } from "@/features/product/components/ProductEmptyState"
import { ProductDeleteDialog } from "@/features/product/components/ProductDeleteDialog"
import {
  PAGE_SIZE,
  STATUS_OPTIONS,
  SORT_OPTIONS,
} from "@/features/product/constants"
import { Button } from "@/shared/ui/Button"
import { Input } from "@/shared/ui/Input"
import { Select } from "@/shared/ui/Select"
import { Skeleton } from "@/shared/ui/Skeleton"
import { useToast } from "@/shared/ui/Toast"
import type {
  ProductWithRelations,
  ProductSortField,
} from "@/features/product/types"

export function ProductList() {
  const storeId = useStoreId()
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [categoryFilter, setCategoryFilter] = useState("")
  const [supplierFilter, setSupplierFilter] = useState("")
  const [sortBy, setSortBy] = useState<ProductSortField>("name")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc")
  const [page, setPage] = useState(1)
  const [archiveTarget, setArchiveTarget] =
    useState<ProductWithRelations | null>(null)
  const [restoreTarget, setRestoreTarget] =
    useState<ProductWithRelations | null>(null)
  const [deleteTarget, setDeleteTarget] =
    useState<ProductWithRelations | null>(null)
  const [deleteBlocked, setDeleteBlocked] = useState<{
    product: ProductWithRelations
    warning: string
  } | null>(null)
  const deferredSearch = useDeferredValue(search)
  const { success, error } = useToast()

  const { data: categoriesData } = useCategories(storeId ?? "", {
    page: 1,
    pageSize: 1000,
    status: "active",
  })
  const { data: suppliersData } = useSuppliers(storeId ?? "", {
    page: 1,
    pageSize: 1000,
    status: "active",
    search: "",
  })

  const categoryOptions = [
    { label: "All Categories", value: "" },
    ...(categoriesData?.data ?? []).map((c) => ({
      label: c.name,
      value: c.id,
    })),
  ]

  const supplierOptions = [
    { label: "All Suppliers", value: "" },
    ...(suppliersData?.data ?? []).map((s) => ({
      label: s.name,
      value: s.id,
    })),
  ]

  const filters = useMemo(() => ({
    search: deferredSearch,
    status: statusFilter as "active" | "archived" | "all",
    category_id: categoryFilter || undefined,
    supplier_id: supplierFilter || undefined,
    sort_by: sortBy,
    sort_order: sortOrder,
    page,
    pageSize: PAGE_SIZE,
  }), [deferredSearch, statusFilter, categoryFilter, supplierFilter, sortBy, sortOrder, page])

  const {
    data,
    isLoading,
    isError,
    error: queryError,
    refetch,
  } = useProducts(storeId ?? "", filters)
  const archiveMutation = useArchiveProduct(storeId ?? "")
  const restoreMutation = useRestoreProduct(storeId ?? "")
  const deleteMutation = useDeleteProduct(storeId ?? "")

  const handleArchive = async () => {
    if (!archiveTarget) return
    try {
      await archiveMutation.mutateAsync(archiveTarget.id)
      success("Product archived")
      setArchiveTarget(null)
    } catch (err) {
      error((err as Error)?.message ?? "Failed to archive product")
    }
  }

  const handleRestore = async () => {
    if (!restoreTarget) return
    try {
      await restoreMutation.mutateAsync(restoreTarget.id)
      success("Product reactivated")
      setRestoreTarget(null)
    } catch (err) {
      error((err as Error)?.message ?? "Failed to reactivate product")
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      const result = await deleteMutation.mutateAsync(deleteTarget.id)
      if (result.blocked) {
        setDeleteBlocked({
          product: deleteTarget,
          warning:
            result.warning ?? "Cannot delete this product. Archive it instead.",
        })
      } else {
        success("Product deleted permanently")
      }
      setDeleteTarget(null)
    } catch (err) {
      setDeleteTarget(null)
      error((err as Error)?.message ?? "Failed to delete product")
    }
  }

  const handleSortChange = useCallback((value: string) => {
    const [field, order] = value.split("-")
    setSortBy(field as ProductSortField)
    setSortOrder((order as "asc" | "desc") ?? "asc")
    setPage(1)
  }, [])

  const sortValue = `${sortBy}-${sortOrder}`

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Products</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage your inventory items.
          </p>
        </div>
        <Link href="/products/new">
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Add Product
          </Button>
        </Link>
      </div>

      <div className="flex flex-wrap items-end gap-3 mb-6">
        <div className="w-full sm:w-56">
          <Input
            placeholder="Search products..."
            aria-label="Search products"
            leftIcon={<Search className="h-4 w-4 text-gray-400" />}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
          />
        </div>
        <div className="w-full sm:w-44">
          <Select
            label="Status"
            options={STATUS_OPTIONS.map((o) => ({
              label: o.label,
              value: o.value,
            }))}
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setPage(1)
            }}
          />
        </div>
        <div className="w-full sm:w-44">
          <Select
            label="Category"
            options={categoryOptions}
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value)
              setPage(1)
            }}
          />
        </div>
        <div className="w-full sm:w-44">
          <Select
            label="Supplier"
            options={supplierOptions}
            value={supplierFilter}
            onChange={(e) => {
              setSupplierFilter(e.target.value)
              setPage(1)
            }}
          />
        </div>
        <div className="w-full sm:w-44">
          <Select
            label="Sort"
            options={SORT_OPTIONS.flatMap((o) => [
              { label: `${o.label} (A-Z)`, value: `${o.value}-asc` },
              { label: `${o.label} (Z-A)`, value: `${o.value}-desc` },
            ])}
            value={sortValue}
            onChange={(e) => handleSortChange(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8">
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        </div>
      ) : isError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <p className="text-sm text-red-600">
            {(queryError as Error)?.message ?? "Failed to load products."}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-3 text-sm text-red-700 underline hover:no-underline"
          >
            Try again
          </button>
        </div>
      ) : data && data.data.length > 0 ? (
        <ProductTable
          products={data.data}
          total={data.count}
          page={data.page}
          pageSize={data.pageSize}
          pageCount={data.pageCount}
          onPageChange={setPage}
          onSort={(key) => {
            if (key === sortBy) {
              setSortOrder(sortOrder === "asc" ? "desc" : "asc")
            } else {
              setSortBy(key as ProductSortField)
              setSortOrder("asc")
            }
            setPage(1)
          }}
          sortKey={sortBy}
          sortDirection={sortOrder}
          onArchive={(product) => setArchiveTarget(product)}
          onRestore={(product) => setRestoreTarget(product)}
          onDelete={(product) => setDeleteTarget(product)}
        />
      ) : (
        <ProductEmptyState isSearching={search.length > 0} />
      )}

      {archiveTarget && (
        <ProductDeleteDialog
          product={archiveTarget}
          mode="archive"
          isProcessing={archiveMutation.isPending}
          onConfirm={handleArchive}
          onCancel={() => setArchiveTarget(null)}
        />
      )}

      {restoreTarget && (
        <ProductDeleteDialog
          product={restoreTarget}
          mode="restore"
          isProcessing={restoreMutation.isPending}
          onConfirm={handleRestore}
          onCancel={() => setRestoreTarget(null)}
        />
      )}

      {deleteTarget && (
        <ProductDeleteDialog
          product={deleteTarget}
          mode="delete-confirm"
          isProcessing={deleteMutation.isPending}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      {deleteBlocked && (
        <ProductDeleteDialog
          product={deleteBlocked.product}
          mode="delete"
          isProcessing={false}
          onConfirm={() => setDeleteBlocked(null)}
          onCancel={() => setDeleteBlocked(null)}
        />
      )}
    </div>
  )
}
