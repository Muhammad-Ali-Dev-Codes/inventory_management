import { z } from "zod"

export const createSupplierSchema = z.object({
  name: z
    .string()
    .min(1, "Supplier name is required")
    .max(200, "Name must be under 200 characters"),
  contact_name: z
    .string()
    .max(200, "Contact name must be under 200 characters")
    .optional()
    .or(z.literal("")),
  email: z
    .string()
    .email("Invalid email address")
    .optional()
    .or(z.literal("")),
  phone: z
    .string()
    .max(30, "Phone must be under 30 characters")
    .optional()
    .or(z.literal("")),
  address: z
    .string()
    .max(500, "Address must be under 500 characters")
    .optional()
    .or(z.literal("")),
})

export type CreateSupplierFormData = z.infer<typeof createSupplierSchema>
