import { z } from "zod"

export const createStockInSchema = z.object({
  product_id: z.string().min(1, "Product is required"),
  supplier_id: z.string().min(1, "Supplier is required"),
  quantity: z
    .number()
    .int("Quantity must be a whole number")
    .positive("Quantity must be greater than 0"),
  unit_cost: z
    .number()
    .min(0, "Unit cost cannot be negative"),
  reference: z
    .string()
    .max(100, "Reference must be under 100 characters")
    .optional()
    .or(z.literal("")),
  invoice_number: z
    .string()
    .max(100, "Invoice number must be under 100 characters")
    .optional()
    .or(z.literal("")),
  notes: z
    .string()
    .max(500, "Notes must be under 500 characters")
    .optional()
    .or(z.literal("")),
  received_by: z
    .string()
    .max(100, "Received by must be under 100 characters")
    .optional()
    .or(z.literal("")),
  transaction_date: z
    .string()
    .optional(),
})

export type CreateStockInFormData = z.infer<typeof createStockInSchema>
