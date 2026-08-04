"use client"

import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { useStoreId } from "@/shared/hooks"
import { useSupplier } from "@/features/suppliers/hooks/useSupplier"
import { useUpdateSupplier } from "@/features/suppliers/hooks/useUpdateSupplier"
import { SupplierForm } from "@/features/suppliers/components/SupplierForm"
import { SupplierStatusBadge } from "@/features/suppliers/components/SupplierStatusBadge"
import { Card, CardHeader, CardBody } from "@/shared/ui/Card"
import { Skeleton } from "@/shared/ui/Skeleton"
import { useToast } from "@/shared/ui/Toast"
import { formatDate } from "@/shared/utils"
import type { CreateSupplierFormData } from "@/features/suppliers/schemas"

export default function SupplierDetailPage() {
  const params = useParams()
  const router = useRouter()
  const storeId = useStoreId()
  const id = params.id as string
  const { data: supplier, isLoading, isError, error: queryError } = useSupplier(storeId ?? "", id)
  const updateMutation = useUpdateSupplier(storeId ?? "")
  const { success, error } = useToast()

  const handleSubmit = async (data: CreateSupplierFormData) => {
    if (!storeId) return

    try {
      await updateMutation.mutateAsync({ id, input: data })
      success("Supplier updated successfully")
      router.push("/suppliers")
    } catch (err) {
      error((err as Error)?.message ?? "Failed to update supplier")
    }
  }

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader title="Loading..." />
          <CardBody>
            <div className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-1/2" />
            </div>
          </CardBody>
        </Card>
      </div>
    )
  }

  if (isError || !supplier) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardBody>
            <p className="text-sm text-red-600">
              {isError ? (queryError as Error)?.message : "Supplier not found"}
            </p>
          </CardBody>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Detail Card */}
      <Card>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <h3 className="text-base font-semibold text-gray-900">{supplier.name}</h3>
            <SupplierStatusBadge status={supplier.status} />
          </div>
          <Link
            href="/suppliers"
            className="text-sm text-gray-500 hover:text-gray-900 transition-colors"
          >
            Back
          </Link>
        </div>
        <CardBody>
          <dl className="grid sm:grid-cols-2 gap-4 text-sm">
            {[
              { label: "Contact Name", value: supplier.contact_name },
              { label: "Email", value: supplier.email },
              { label: "Phone", value: supplier.phone },
              { label: "Address", value: supplier.address },
              { label: "Created", value: formatDate(supplier.created_at) },
              { label: "Updated", value: formatDate(supplier.updated_at) },
            ].map(({ label, value }) => (
              <div key={label}>
                <dt className="text-gray-500">{label}</dt>
                <dd className="text-gray-900 font-medium mt-0.5">
                  {value ?? "—"}
                </dd>
              </div>
            ))}
          </dl>
        </CardBody>
      </Card>

      {/* Edit Form Card */}
      <Card>
        <CardHeader title="Edit Supplier" />
        <CardBody>
          <SupplierForm
            defaultValues={{
              name: supplier.name,
              contact_name: supplier.contact_name ?? "",
              email: supplier.email ?? "",
              phone: supplier.phone ?? "",
              address: supplier.address ?? "",
            }}
            isSubmitting={updateMutation.isPending}
            onSubmit={handleSubmit}
            onCancel={() => router.push("/suppliers")}
          />
        </CardBody>
      </Card>
    </div>
  )
}
