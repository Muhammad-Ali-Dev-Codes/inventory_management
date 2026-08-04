"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Input } from "@/shared/ui/Input"
import { Button } from "@/shared/ui/Button"
import {
  createSupplierSchema,
  type CreateSupplierFormData,
} from "../schemas"
import type { CreateSupplierInput } from "../types"

interface SupplierFormProps {
  defaultValues?: CreateSupplierInput
  isSubmitting: boolean
  onSubmit: (data: CreateSupplierFormData) => void | Promise<void>
  onCancel: () => void
}

export function SupplierForm({
  defaultValues,
  isSubmitting,
  onSubmit,
  onCancel,
}: SupplierFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateSupplierFormData>({
    resolver: zodResolver(createSupplierSchema),
    defaultValues: {
      name: defaultValues?.name ?? "",
      contact_name: defaultValues?.contact_name ?? "",
      email: defaultValues?.email ?? "",
      phone: defaultValues?.phone ?? "",
      address: defaultValues?.address ?? "",
    },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <Input
        label="Supplier Name"
        placeholder="e.g. Coca-Cola Distributors"
        error={errors.name?.message}
        {...register("name")}
      />

      <Input
        label="Contact Name"
        placeholder="e.g. John Smith"
        error={errors.contact_name?.message}
        {...register("contact_name")}
      />

      <div className="grid sm:grid-cols-2 gap-5">
        <Input
          label="Email"
          type="email"
          placeholder="john@example.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <Input
          label="Phone"
          type="tel"
          placeholder="+1 555-0123"
          error={errors.phone?.message}
          {...register("phone")}
        />
      </div>

      <Input
        label="Address"
        placeholder="123 Main St, City, Country"
        error={errors.address?.message}
        {...register("address")}
      />

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
        <Button type="button" variant="secondary" size="md" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="md" isLoading={isSubmitting}>
          {defaultValues ? "Update Supplier" : "Add Supplier"}
        </Button>
      </div>
    </form>
  )
}
