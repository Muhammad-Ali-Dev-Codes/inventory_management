"use client"

import { useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Input } from "@/shared/ui/Input"
import { Select } from "@/shared/ui/Select"
import { Button } from "@/shared/ui/Button"
import { BarcodeSearchField } from "@/features/scanner/components/BarcodeSearchField"
import type { ScannedProduct } from "@/features/scanner/types"
import { createStockOutSchema, type CreateStockOutFormData } from "../schemas"

interface StockOutFormProps {
  productOptions: { label: string; value: string }[]
  isSubmitting: boolean
  availableStock: number | null
  onSubmit: (data: CreateStockOutFormData) => void | Promise<void>
  onCancel: () => void
  onProductChange?: (productId: string) => void
}

export function StockOutForm({
  productOptions,
  isSubmitting,
  availableStock,
  onSubmit,
  onCancel,
  onProductChange,
}: StockOutFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<CreateStockOutFormData>({
    resolver: zodResolver(createStockOutSchema),
    defaultValues: {
      product_id: "",
      quantity: 1,
      selling_price: 0,
      reference: "",
      customer_name: "",
      notes: "",
      sold_by: "",
    },
  })

  const [scannedProduct, setScannedProduct] = useState<ScannedProduct | null>(
    null,
  )

  const handleProductFound = (p: ScannedProduct) => {
    setScannedProduct(p)
    setValue("product_id", p.id)
    onProductChange?.(p.id)
  }

  const selectedQty = useWatch({ control, name: "quantity" })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <BarcodeSearchField
        product={scannedProduct}
        onProductFound={handleProductFound}
      />

      <Select
        label="Product"
        options={productOptions}
        {...register("product_id", {
          onChange: (e) => onProductChange?.(e.target.value),
        })}
        error={errors.product_id?.message}
        placeholder="Search and select a product"
      />

      {availableStock !== null && (
        <p className="text-sm text-gray-500 -mt-3">
          Available stock: <span className="font-semibold">{availableStock}</span>
        </p>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        <Input
          label="Quantity Sold"
          type="number"
          min={1}
          step={1}
          placeholder="Enter quantity"
          {...register("quantity", { valueAsNumber: true })}
          error={errors.quantity?.message}
        />

        <Input
          label="Selling Price"
          type="number"
          min={0}
          step={0.01}
          placeholder="0.00"
          {...register("selling_price", { valueAsNumber: true })}
          error={errors.selling_price?.message}
        />
      </div>

      {availableStock !== null && selectedQty > availableStock && (
        <p className="text-sm text-red-600">
          Quantity exceeds available stock ({availableStock})
        </p>
      )}

      <Input
        label="Reference Number"
        placeholder="e.g. SALE-001"
        {...register("reference")}
        error={errors.reference?.message}
      />

      <div className="grid sm:grid-cols-2 gap-4">
        <Input
          label="Customer Name (optional)"
          placeholder="Customer name"
          {...register("customer_name")}
          error={errors.customer_name?.message}
        />

        <Input
          label="Sold By (optional)"
          placeholder="Name of sales person"
          {...register("sold_by")}
          error={errors.sold_by?.message}
        />
      </div>

      <Input
        label="Notes (optional)"
        placeholder="Any additional notes"
        {...register("notes")}
        error={errors.notes?.message}
      />

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          Record Sale
        </Button>
      </div>
    </form>
  )
}
