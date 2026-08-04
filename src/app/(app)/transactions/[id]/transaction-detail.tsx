"use client"

import { useParams } from "next/navigation"
import Link from "next/link"
import { useTransaction } from "@/features/transactions"
import { useStoreId } from "@/shared/hooks"
import { TransactionDetail } from "@/features/transactions/components/TransactionDetail"
import { Skeleton } from "@/shared/ui/Skeleton"
import { ErrorState } from "@/shared/ui/ErrorState"

export function TransactionDetailClient() {
  const { id } = useParams<{ id: string }>()
  const storeId = useStoreId()
  const { data, isLoading, isError, error, refetch } = useTransaction(
    storeId ?? "",
    id,
  )

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4" aria-busy="true">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  if (isError) {
    return (
      <ErrorState
        description={(error as Error)?.message ?? "Failed to load transaction."}
        onRetry={() => refetch()}
      />
    )
  }

  if (!data) {
    return (
      <div className="py-12 text-center text-gray-400">
        Transaction not found.
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Transaction Detail</h1>
          <p className="mt-1 text-sm text-gray-500">
            Immutable record — history is never edited or deleted.
          </p>
        </div>
        <Link
          href="/transactions"
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          ← Back to history
        </Link>
      </div>
      <TransactionDetail transaction={data} />
    </div>
  )
}
