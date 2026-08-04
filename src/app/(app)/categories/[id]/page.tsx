"use client"

import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { useStoreId } from "@/shared/hooks"
import { useCategory } from "@/features/categories/hooks/useCategory"
import { useUpdateCategory } from "@/features/categories/hooks/useUpdateCategory"
import { CategoryForm } from "@/features/categories/components/CategoryForm"
import { CategoryStatusBadge } from "@/features/categories/components/CategoryStatusBadge"
import { Card, CardBody } from "@/shared/ui/Card"
import { Skeleton } from "@/shared/ui/Skeleton"
import { useToast } from "@/shared/ui/Toast"
import { formatDate } from "@/shared/utils"
import type { CreateCategoryFormData } from "@/features/categories/schemas"

export default function CategoryDetailPage() {
  const params = useParams()
  const router = useRouter()
  const storeId = useStoreId()
  const id = params.id as string
  const { data: category, isLoading, isError, error: queryError } = useCategory(storeId ?? "", id)
  const updateMutation = useUpdateCategory(storeId ?? "")
  const { success, error } = useToast()

  const handleSubmit = async (data: CreateCategoryFormData) => {
    if (!storeId) return

    try {
      await updateMutation.mutateAsync({ id, input: data })
      success("Category updated successfully")
      router.push("/categories")
    } catch (err) {
      error((err as Error)?.message ?? "Failed to update category")
    }
  }

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardBody>
            <div className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </CardBody>
        </Card>
      </div>
    )
  }

  if (isError || !category) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardBody>
            <p className="text-sm text-red-600">
              {isError ? (queryError as Error)?.message : "Category not found"}
            </p>
          </CardBody>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <h3 className="text-base font-semibold text-gray-900">{category.name}</h3>
            <CategoryStatusBadge status={category.status} />
          </div>
          <Link
            href="/categories"
            className="text-sm text-gray-500 hover:text-gray-900 transition-colors"
          >
            Back
          </Link>
        </div>
        <CardBody>
          <dl className="grid sm:grid-cols-2 gap-4 text-sm">
            {[
              { label: "Description", value: category.description },
              { label: "Display Order", value: String(category.display_order) },
              { label: "Products", value: `${category.product_count} product(s)` },
              { label: "Created", value: formatDate(category.created_at) },
              { label: "Updated", value: formatDate(category.updated_at) },
            ].map(({ label, value }, i) => (
              <div key={i}>
                <dt className="text-gray-500">{label}</dt>
                <dd className="text-gray-900 font-medium mt-0.5">
                  {value ?? "—"}
                </dd>
              </div>
            ))}
          </dl>
        </CardBody>
      </Card>

      <Card>
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="text-base font-semibold text-gray-900">Edit Category</h3>
        </div>
        <CardBody>
          <CategoryForm
            defaultValues={{
              name: category.name,
              description: category.description ?? "",
              display_order: category.display_order,
            }}
            isSubmitting={updateMutation.isPending}
            onSubmit={handleSubmit}
            onCancel={() => router.push("/categories")}
          />
        </CardBody>
      </Card>
    </div>
  )
}
