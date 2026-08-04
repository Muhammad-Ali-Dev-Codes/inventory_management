import { z } from "zod"

export const createStockOutSchema = z.object({
  product_id: z.string().min(1, "Product is required"),
  quantity: z
    .number()
    .int("Quantity must be a whole number")
    .positive("Quantity must be greater than 0"),
  selling_price: z
    .number()
    .min(0, "Selling price cannot be negative"),
  reference: z
    .string()
    .max(100, "Reference must be under 100 characters")
    .optional()
    .or(z.literal("")),
  customer_name: z
    .string()
    .max(200, "Customer name must be under 200 characters")
    .optional()
    .or(z.literal("")),
  notes: z
    .string()
    .max(500, "Notes must be under 500 characters")
    .optional()
    .or(z.literal("")),
  sold_by: z
    .string()
    .max(100, "Sold by must be under 100 characters")
    .optional()
    .or(z.literal("")),
})

export type CreateStockOutFormData = z.infer<typeof createStockOutSchema>
