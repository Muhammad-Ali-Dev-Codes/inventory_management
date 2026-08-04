"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Input } from "@/shared/ui/Input"
import { Select } from "@/shared/ui/Select"
import { Button } from "@/shared/ui/Button"
import { BarcodeSearchField } from "@/features/scanner/components/BarcodeSearchField"
import type { ScannedProduct } from "@/features/scanner/types"
import { createStockInSchema, type CreateStockInFormData } from "../schemas"

interface StockInFormProps {
  productOptions: { label: string; value: string }[]
  supplierOptions: { label: string; value: string }[]
  isSubmitting: boolean
  onSubmit: (data: CreateStockInFormData) => void | Promise<void>
  onCancel: () => void
}

export function StockInForm({
  productOptions,
  supplierOptions,
  isSubmitting,
  onSubmit,
  onCancel,
}: StockInFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CreateStockInFormData>({
    resolver: zodResolver(createStockInSchema),
    defaultValues: {
      product_id: "",
      supplier_id: "",
      quantity: 1,
      unit_cost: 0,
      reference: "",
      invoice_number: "",
      notes: "",
      received_by: "",
      transaction_date: new Date().toISOString().split("T")[0],
    },
  })

  const [scannedProduct, setScannedProduct] = useState<ScannedProduct | null>(
    null,
  )

  const handleProductFound = (p: ScannedProduct) => {
    setScannedProduct(p)
    setValue("product_id", p.id)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div className="grid sm:grid-cols-2 gap-4">
        <Input
          label="Transaction Date"
          type="date"
          {...register("transaction_date")}
          error={errors.transaction_date?.message}
        />

        <Input
          label="Received By"
          placeholder="Name of person receiving"
          {...register("received_by")}
          error={errors.received_by?.message}
        />
      </div>

      <Select
        label="Supplier"
        options={supplierOptions}
        {...register("supplier_id")}
        error={errors.supplier_id?.message}
        placeholder="Select a supplier"
      />

      <BarcodeSearchField
        product={scannedProduct}
        onProductFound={handleProductFound}
      />

      <Select
        label="Product"
        options={productOptions}
        {...register("product_id")}
        error={errors.product_id?.message}
        placeholder="Search and select a product"
      />

      <div className="grid sm:grid-cols-2 gap-4">
        <Input
          label="Quantity Received"
          type="number"
          min={1}
          step={1}
          placeholder="Enter quantity"
          {...register("quantity", { valueAsNumber: true })}
          error={errors.quantity?.message}
        />

        <Input
          label="Unit Cost"
          type="number"
          min={0}
          step={0.01}
          placeholder="0.00"
          {...register("unit_cost", { valueAsNumber: true })}
          error={errors.unit_cost?.message}
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Input
          label="Reference Number"
          placeholder="e.g. PO-12345"
          {...register("reference")}
          error={errors.reference?.message}
        />

        <Input
          label="Invoice Number (optional)"
          placeholder="e.g. INV-001"
          {...register("invoice_number")}
          error={errors.invoice_number?.message}
        />
      </div>

      <Input
        label="Notes (optional)"
        placeholder="Any additional notes about this receipt"
        {...register("notes")}
        error={errors.notes?.message}
      />

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          Record Stock In
        </Button>
      </div>
    </form>
  )
}
