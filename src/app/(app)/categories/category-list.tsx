"use client"

import { useState, useDeferredValue } from "react"
import Link from "next/link"
import { Plus, Search } from "lucide-react"
import { useStoreId } from "@/shared/hooks"
import { useCategories } from "@/features/categories/hooks/useCategories"
import { useDeleteCategory } from "@/features/categories/hooks/useDeleteCategory"
import { CategoryTable } from "@/features/categories/components/CategoryTable"
import { CategoryEmptyState } from "@/features/categories/components/CategoryEmptyState"
import { CategoryDeleteDialog } from "@/features/categories/components/CategoryDeleteDialog"
import { PAGE_SIZE } from "@/features/categories/constants"
import { Button } from "@/shared/ui/Button"
import { Input } from "@/shared/ui/Input"
import { ErrorState } from "@/shared/ui/ErrorState"
import { useToast } from "@/shared/ui/Toast"
import type { Category } from "@/features/categories/types"

export function CategoryList() {
  const storeId = useStoreId()
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null)
  const deferredSearch = useDeferredValue(search)
  const { success, error } = useToast()

  const filters = {
    search: deferredSearch,
    status: "all" as const,
    page,
    pageSize: PAGE_SIZE,
  }

  const { data, isLoading, isError, error: queryError, refetch } = useCategories(storeId ?? "", filters)
  const deleteMutation = useDeleteCategory(storeId ?? "", {
    onError: (warning) => {
      error(warning)
      setDeleteTarget(null)
    },
    onSuccess: () => {
      success("Category deleted")
      setDeleteTarget(null)
    },
  })

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteMutation.mutateAsync(deleteTarget.id)
    } catch {
      // onError already surfaces the message and closes the dialog
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">Categories</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Organize your products into logical groups.
          </p>
        </div>
        <Link href="/categories/new">
          <Button variant="primary" size="sm" leftIcon={<Plus className="h-4 w-4" />}>
            Add Category
          </Button>
        </Link>
      </div>

      <div className="mb-6 max-w-sm">
        <Input
          placeholder="Search categories..."
          aria-label="Search categories"
          leftIcon={<Search className="h-4 w-4 text-gray-400" />}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
        />
      </div>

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
          title="Failed to load categories"
          description={(queryError as Error)?.message ?? "Please try again."}
          onRetry={() => refetch()}
        />
      ) : data && data.data.length > 0 ? (
        <>
          <CategoryTable
            categories={data.data}
            onDelete={(category) => setDeleteTarget(category)}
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
        <CategoryEmptyState isSearching={search.length > 0} />
      )}

      {deleteTarget && (
        <CategoryDeleteDialog
          category={deleteTarget}
          isDeleting={deleteMutation.isPending}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  )
}
