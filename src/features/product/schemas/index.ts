import { z } from "zod"
import { PRODUCT_UNITS } from "../constants"

const productFields = {
  name: z
    .string()
    .min(1, "Product name is required")
    .max(200, "Name must be under 200 characters"),
  sku: z
    .string()
    .max(50, "SKU must be under 50 characters"),
  barcode: z
    .string()
    .max(50, "Barcode must be under 50 characters")
    .optional()
    .or(z.literal("")),
  qr_code: z
    .string()
    .max(255, "QR code must be under 255 characters")
    .optional()
    .or(z.literal("")),
  supplier_id: z.string().min(1, "Supplier is required"),
  category_id: z.string().min(1, "Category is required"),
  purchase_price: z
    .number()
    .min(0, "Purchase price must be 0 or more"),
  selling_price: z
    .number()
    .min(0, "Selling price must be 0 or more"),
  unit: z.enum(PRODUCT_UNITS, {
    error: "Please select a valid unit",
  }),
  min_stock: z
    .number()
    .int("Must be a whole number")
    .min(0, "Minimum stock cannot be negative")
    .default(5),
  description: z
    .string()
    .max(2000, "Description must be under 2000 characters")
    .optional()
    .or(z.literal("")),
  image_url: z
    .string()
    .max(500, "Image URL must be under 500 characters")
    .optional()
    .or(z.literal("")),
}

export const createProductSchema = z
  .object(productFields)
  .refine((data) => data.selling_price >= data.purchase_price, {
    message: "Selling price cannot be lower than purchase price",
    path: ["selling_price"],
  })

export const updateProductSchema = z
  .object(productFields)
  .partial()
  .superRefine((data, ctx) => {
    if (
      data.selling_price !== undefined &&
      data.purchase_price !== undefined &&
      data.selling_price < data.purchase_price
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Selling price cannot be lower than purchase price",
        path: ["selling_price"],
      })
    }
  })

export type CreateProductFormData = z.infer<typeof createProductSchema>

export type ProductUnit = (typeof PRODUCT_UNITS)[number]
