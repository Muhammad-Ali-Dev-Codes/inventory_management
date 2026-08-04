"use client"

import { useCallback } from "react"
import { useForm, useWatch } from "react-hook-form"
import type { Resolver } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useStoreId } from "@/shared/hooks"
import { useCategories } from "@/features/categories/hooks/useCategories"
import { useSuppliers } from "@/features/suppliers/hooks/useSuppliers"
import { Input } from "@/shared/ui/Input"
import { Select } from "@/shared/ui/Select"
import { Button } from "@/shared/ui/Button"
import { productService } from "../services/product-service"
import { normalizeSkuText } from "../utils/sku-utils"
import { PRODUCT_UNITS } from "../constants"
import {
  createProductSchema,
  type CreateProductFormData,
} from "../schemas"

interface ProductFormProps {
  defaultValues?: CreateProductFormData & { id?: string }
  isSubmitting: boolean
  onSubmit: (data: CreateProductFormData) => void | Promise<void>
  onCancel: () => void
}

const UNIT_OPTIONS = PRODUCT_UNITS.map((u) => ({ label: u, value: u }))

export function ProductForm({
  defaultValues,
  isSubmitting,
  onSubmit,
  onCancel,
}: ProductFormProps) {
  const storeId = useStoreId()
  const isEditing = !!defaultValues?.id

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

  const categoryOptions = (categoriesData?.data ?? []).map((c) => ({
    label: c.name,
    value: c.id,
  }))

  const supplierOptions = (suppliersData?.data ?? []).map((s) => ({
    label: s.name,
    value: s.id,
  }))

  const {
    register,
    handleSubmit,
    setValue,
    control,
    setError,
    formState: { errors },
  } = useForm<CreateProductFormData>({
    resolver: zodResolver(createProductSchema) as unknown as Resolver<CreateProductFormData>,
    defaultValues: {
      name: defaultValues?.name ?? "",
      sku: defaultValues?.sku ?? "",
      barcode: defaultValues?.barcode ?? "",
      qr_code: defaultValues?.qr_code ?? "",
      supplier_id: defaultValues?.supplier_id ?? "",
      category_id: defaultValues?.category_id ?? "",
      purchase_price: defaultValues?.purchase_price ?? 0,
      selling_price: defaultValues?.selling_price ?? 0,
      unit: defaultValues?.unit ?? "pcs",
      min_stock: defaultValues?.min_stock ?? 5,
      description: defaultValues?.description ?? "",
      image_url: defaultValues?.image_url ?? "",
    },
  })

  const checkSku = useCallback(
    async (sku: string) => {
      if (!storeId || !sku) return
      const taken = await productService.isSkuTaken(storeId, sku, defaultValues?.id)
      if (taken) {
        setError("sku", { message: "This SKU is already in use" })
      }
    },
    [storeId, defaultValues?.id, setError],
  )

  const checkBarcode = useCallback(
    async (barcode: string) => {
      if (!storeId || !barcode) return
      const taken = await productService.isBarcodeTaken(
        storeId,
        barcode,
        defaultValues?.id,
      )
      if (taken) {
        setError("barcode", { message: "This barcode is already in use" })
      }
    },
    [storeId, defaultValues?.id, setError],
  )

  const checkQrCode = useCallback(
    async (qrCode: string) => {
      if (!storeId || !qrCode) return
      const taken = await productService.isQrCodeTaken(
        storeId,
        qrCode,
        defaultValues?.id,
      )
      if (taken) {
        setError("qr_code", { message: "This QR code is already in use" })
      }
    },
    [storeId, defaultValues?.id, setError],
  )

  const productName = useWatch({ control, name: "name" }) ?? ""

  const handleGenerateSku = useCallback(() => {
    if (!productName.trim()) return
    setValue("sku", normalizeSkuText(productName))
    setError("sku", { message: undefined })
  }, [productName, setValue, setError])

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <section>
        <h3 className="text-sm font-semibold text-gray-900 mb-4">
          Basic Information
        </h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <Input
            label="Product Name"
            placeholder="e.g. Organic Green Tea"
            error={errors.name?.message}
            {...register("name")}
          />
          <div className="flex items-end gap-2">
            <Input
              label="SKU"
              placeholder="e.g. TEA-001"
              error={errors.sku?.message}
              helperText="Leave blank to auto-generate from product name."
              className="flex-1"
              {...register("sku", {
                onBlur: (e) => e.target.value && checkSku(e.target.value),
              })}
            />
            {!isEditing && (
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={handleGenerateSku}
                disabled={!productName.trim()}
                className="shrink-0"
              >
                Generate
              </Button>
            )}
          </div>
          <Input
            label="Barcode"
            placeholder="e.g. 8901234567890"
            error={errors.barcode?.message}
            helperText="Optional. Leave blank to use the SKU."
            {...register("barcode", {
              onBlur: (e) => e.target.value && checkBarcode(e.target.value),
            })}
          />
          <Input
            label="QR Code"
            placeholder="Optional. Internal warehouse QR code."
            error={errors.qr_code?.message}
            helperText="Optional. Leave blank to use the SKU."
            {...register("qr_code", {
              onBlur: (e) => e.target.value && checkQrCode(e.target.value),
            })}
          />
          <div className="sm:col-span-2">
            <Input
              label="Description"
              placeholder="Brief description of the product"
              error={errors.description?.message}
              {...register("description")}
            />
          </div>
        </div>
      </section>

      <section>
        <h3 className="text-sm font-semibold text-gray-900 mb-4">
          Classification
        </h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <Select
            label="Category"
            placeholder="Select a category"
            options={categoryOptions}
            error={errors.category_id?.message}
            {...register("category_id")}
          />
          <Select
            label="Supplier"
            placeholder="Select a supplier"
            options={supplierOptions}
            error={errors.supplier_id?.message}
            {...register("supplier_id")}
          />
        </div>
      </section>

      <section>
        <h3 className="text-sm font-semibold text-gray-900 mb-4">
          Pricing
        </h3>
        <div className="grid sm:grid-cols-3 gap-4">
          <Input
            label="Purchase Price"
            type="number"
            step="0.01"
            placeholder="0.00"
            error={errors.purchase_price?.message}
            {...register("purchase_price", { valueAsNumber: true })}
          />
          <Input
            label="Selling Price"
            type="number"
            step="0.01"
            placeholder="0.00"
            error={errors.selling_price?.message}
            {...register("selling_price", { valueAsNumber: true })}
          />
          <Select
            label="Unit"
            options={UNIT_OPTIONS}
            error={errors.unit?.message}
            {...register("unit")}
          />
        </div>
      </section>

      <section>
        <h3 className="text-sm font-semibold text-gray-900 mb-4">
          Inventory Settings
        </h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <Input
            label="Minimum Stock"
            type="number"
            placeholder="5"
            helperText="Alert when stock drops below this level"
            error={errors.min_stock?.message}
            {...register("min_stock", { valueAsNumber: true })}
          />
          <Input
            label="Image URL"
            placeholder="https://..."
            helperText="Optional. Stored with the product but not displayed yet."
            error={errors.image_url?.message}
            {...register("image_url")}
          />
        </div>
      </section>

      <div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-100">
        <Button
          type="button"
          variant="secondary"
          size="md"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="md" isLoading={isSubmitting}>
          {isEditing ? "Update Product" : "Add Product"}
        </Button>
      </div>
    </form>
  )
}
