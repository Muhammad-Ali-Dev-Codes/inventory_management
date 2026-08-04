"use client"

import { useState, useDeferredValue } from "react"
import Link from "next/link"
import { Plus, Search } from "lucide-react"
import { useStoreId } from "@/shared/hooks"
import { useSuppliers } from "@/features/suppliers/hooks/useSuppliers"
import { useDeleteSupplier } from "@/features/suppliers/hooks/useDeleteSupplier"
import { SupplierTable } from "@/features/suppliers/components/SupplierTable"
import { SupplierEmptyState } from "@/features/suppliers/components/SupplierEmptyState"
import { SupplierDeleteDialog } from "@/features/suppliers/components/SupplierDeleteDialog"
import { PAGE_SIZE } from "@/features/suppliers/constants"
import { Button } from "@/shared/ui/Button"
import { Input } from "@/shared/ui/Input"
import { ErrorState } from "@/shared/ui/ErrorState"
import { useToast } from "@/shared/ui/Toast"
import type { Supplier } from "@/features/suppliers/types"

export function SupplierList() {
  const storeId = useStoreId()
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [deleteTarget, setDeleteTarget] = useState<Supplier | null>(null)
  const deferredSearch = useDeferredValue(search)
  const { success, error, warning } = useToast()

  const filters = {
    search: deferredSearch,
    status: "all" as const,
    page,
    pageSize: PAGE_SIZE,
  }

  const { data, isLoading, isError, error: queryError, refetch } = useSuppliers(storeId ?? "", filters)
  const deleteMutation = useDeleteSupplier(storeId ?? "", {
    onSuccess: (result) => {
      if (result.warning) {
        warning(result.warning)
      } else {
        success("Supplier deleted")
      }
    },
  })

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteMutation.mutateAsync(deleteTarget.id)
      setDeleteTarget(null)
    } catch (err) {
      error(
        err instanceof Error ? err.message : "Couldn't delete supplier. Please try again.",
      )
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">Suppliers</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Manage your product suppliers and their details.
          </p>
        </div>
        <Link href="/suppliers/new">
          <Button variant="primary" size="sm" leftIcon={<Plus className="h-4 w-4" />}>
            Add Supplier
          </Button>
        </Link>
      </div>

      {/* Search */}
      <div className="mb-6 max-w-sm">
        <Input
          placeholder="Search suppliers..."
          aria-label="Search suppliers"
          leftIcon={<Search className="h-4 w-4 text-gray-400" />}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
        />
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 dark:border-gray-700 dark:bg-gray-900">
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-10 bg-gray-100 dark:bg-gray-800 rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      ) : isError ? (
        <ErrorState
          title="Failed to load suppliers"
          description={(queryError as Error)?.message ?? "Please try again."}
          onRetry={() => refetch()}
        />
      ) : data && data.data.length > 0 ? (
        <>
          <SupplierTable
            suppliers={data.data}
            onDelete={(supplier) => setDeleteTarget(supplier)}
          />
          {data.pageCount > 1 && (
            <div className="flex items-center justify-between mt-4 text-sm text-gray-500 dark:text-gray-400">
              <span>
                Page {data.page} of {data.pageCount}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
                  aria-label="Previous page"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= data.pageCount}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
                  aria-label="Next page"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <SupplierEmptyState isSearching={search.length > 0} />
      )}

      {/* Delete Dialog */}
      {deleteTarget && (
        <SupplierDeleteDialog
          supplier={deleteTarget}
          isDeleting={deleteMutation.isPending}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  )
}
