import { z } from "zod"

export const inventoryFiltersSchema = z.object({
  search: z.string().optional(),
  category_id: z.string().optional(),
  supplier_id: z.string().optional(),
  status: z.enum(["in_stock", "low_stock", "out_of_stock", "archived", "all"]).optional(),
  low_stock_only: z.boolean().optional(),
  out_of_stock_only: z.boolean().optional(),
  sort_by: z.enum(["name", "quantity", "updated_at"]).optional(),
  sort_order: z.enum(["asc", "desc"]).optional(),
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1).max(100),
})

export type InventoryFiltersInput = z.infer<typeof inventoryFiltersSchema>
