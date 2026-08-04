"use client"

import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { useStockInDetail } from "@/features/stock-in/hooks/useStockInDetail"
import { useStoreId } from "@/shared/hooks"
import { StockInDetail as StockInDetailComponent } from "@/features/stock-in/components/StockInDetail"
import { Button } from "@/shared/ui/Button"
import { ErrorState } from "@/shared/ui/ErrorState"
import { Skeleton, SkeletonCard } from "@/shared/ui/Skeleton"

export function StockInDetailClient() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const storeId = useStoreId()
  const { data: transaction, isLoading, isError, error, refetch } = useStockInDetail(
    storeId ?? "",
    id,
  )

  if (isError) {
    return (
      <ErrorState
        title="Couldn't load this stock-in record"
        description={error?.message ?? "Please try again."}
        onRetry={() => refetch()}
      />
    )
  }

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto flex flex-col gap-6" role="status" aria-busy="true">
        <Skeleton className="h-8 w-56" />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    )
  }

  if (!transaction) {
    return (
      <div className="py-12 text-center text-gray-400">
        Stock-in record not found.
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/stock-in"
            className="text-sm text-blue-600 hover:underline"
          >
            &larr; Back to Stock In
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-1">
            Stock In Detail
          </h1>
        </div>
        <Button variant="secondary" onClick={() => router.push("/stock-in")}>
          Back
        </Button>
      </div>

      <StockInDetailComponent transaction={transaction} />
    </div>
  )
}
