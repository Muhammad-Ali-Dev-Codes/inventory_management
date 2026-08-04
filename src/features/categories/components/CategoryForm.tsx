"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Input } from "@/shared/ui/Input"
import { Button } from "@/shared/ui/Button"
import {
  createCategorySchema,
  type CreateCategoryFormData,
} from "../schemas"
import type { CreateCategoryInput } from "../types"

interface CategoryFormProps {
  defaultValues?: CreateCategoryInput
  isSubmitting: boolean
  onSubmit: (data: CreateCategoryFormData) => void | Promise<void>
  onCancel: () => void
}

export function CategoryForm({
  defaultValues,
  isSubmitting,
  onSubmit,
  onCancel,
}: CategoryFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateCategoryFormData>({
    resolver: zodResolver(createCategorySchema),
    defaultValues: {
      name: defaultValues?.name ?? "",
      description: defaultValues?.description ?? "",
      display_order: defaultValues?.display_order ?? 0,
    },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <Input
        label="Category Name"
        placeholder="e.g. Beverages"
        error={errors.name?.message}
        {...register("name")}
      />

      <Input
        label="Description"
        placeholder="e.g. Carbonated drinks, juices, water"
        error={errors.description?.message}
        {...register("description")}
      />

      <Input
        label="Display Order"
        type="number"
        placeholder="0"
        helperText="Lower numbers appear first"
        error={errors.display_order?.message}
        {...register("display_order", { valueAsNumber: true })}
      />

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
        <Button type="button" variant="secondary" size="md" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="md" isLoading={isSubmitting}>
          {defaultValues ? "Update Category" : "Add Category"}
        </Button>
      </div>
    </form>
  )
}
