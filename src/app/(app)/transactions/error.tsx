"use client"

import { useEffect } from "react"
import { reportError } from "@/shared/lib/error-logger"
import { ErrorState } from "@/shared/ui/ErrorState"

export default function TransactionsError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string }
  unstable_retry: () => void
}) {
  useEffect(() => {
    reportError(error, "error", { boundary: "transactions" })
  }, [error])

  return (
    <div className="flex min-h-[50vh] items-center justify-center p-6">
      <ErrorState
        title="Transactions failed to load"
        description={error.message || "Something went wrong while loading transactions."}
        onRetry={() => unstable_retry()}
      />
    </div>
  )
}
