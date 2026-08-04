"use client"

import { useRouter } from "next/navigation"
import { useStoreId } from "@/shared/hooks"
import { useCreateCategory } from "@/features/categories/hooks/useCreateCategory"
import { CategoryForm } from "@/features/categories/components/CategoryForm"
import { Card, CardHeader, CardBody } from "@/shared/ui/Card"
import { useToast } from "@/shared/ui/Toast"
import type { CreateCategoryFormData } from "@/features/categories/schemas"

export default function NewCategoryPage() {
  const router = useRouter()
  const storeId = useStoreId()
  const createMutation = useCreateCategory(storeId ?? "")
  const { success, error } = useToast()

  const handleSubmit = async (data: CreateCategoryFormData) => {
    if (!storeId) return

    try {
      await createMutation.mutateAsync(data)
      success("Category created successfully")
      router.push("/categories")
    } catch (err) {
      error((err as Error)?.message ?? "Failed to create category")
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader title="Add Category" />
        <CardBody>
          <CategoryForm
            isSubmitting={createMutation.isPending}
            onSubmit={handleSubmit}
            onCancel={() => router.push("/categories")}
          />
        </CardBody>
      </Card>
    </div>
  )
}
