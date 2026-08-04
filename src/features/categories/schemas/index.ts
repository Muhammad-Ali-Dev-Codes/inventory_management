import { z } from "zod"

export const createCategorySchema = z.object({
  name: z
    .string()
    .min(1, "Category name is required")
    .max(100, "Name must be under 100 characters"),
  description: z
    .string()
    .max(500, "Description must be under 500 characters")
    .optional()
    .or(z.literal("")),
  display_order: z
    .number()
    .int("Must be a whole number")
    .min(0, "Minimum order is 0")
    .max(9999, "Maximum order is 9999"),
})

export type CreateCategoryFormData = z.infer<typeof createCategorySchema>
