import { z } from "zod"
import { TRANSACTION_TYPES, TRANSACTION_STATUSES } from "../types"

export const transactionFiltersSchema = z.object({
  search: z.string().trim().max(200).optional(),
  category_id: z.string().uuid().optional(),
  supplier_id: z.string().uuid().optional(),
  type: z.enum(TRANSACTION_TYPES).optional(),
  status: z.enum(TRANSACTION_STATUSES).optional(),
  date_from: z.string().datetime().optional(),
  date_to: z.string().datetime().optional(),
  sortBy: z
    .enum(["created_at", "transaction_date", "product_name", "quantity", "type"])
    .default("created_at"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
  page: z.number().int().positive().default(1),
  pageSize: z.number().int().positive().max(100).default(20),
})

export type TransactionFiltersInput = z.input<typeof transactionFiltersSchema>
export type TransactionFiltersOutput = z.output<typeof transactionFiltersSchema>
