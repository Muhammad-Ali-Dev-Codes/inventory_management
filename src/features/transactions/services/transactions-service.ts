import { transactionsRepo } from "../repositories/transactions-repo"
import type {
  TransactionFilters,
  TransactionWithRelations,
  TransactionType,
  PaginatedResult,
} from "../types"

export const transactionsService = {
  async list(
    storeId: string,
    filters: TransactionFilters,
  ): Promise<PaginatedResult<TransactionWithRelations>> {
    const { data, count } = await transactionsRepo.list(storeId, filters)
    return {
      data,
      count,
      page: filters.page,
      pageSize: filters.pageSize,
      pageCount: Math.ceil(count / filters.pageSize),
    }
  },

  async getById(storeId: string, id: string): Promise<TransactionWithRelations | null> {
    return transactionsRepo.getById(storeId, id)
  },

  async generateReference(type: TransactionType): Promise<string> {
    return transactionsRepo.generateReference(type)
  },
}
