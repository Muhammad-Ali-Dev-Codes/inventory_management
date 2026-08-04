"use client"

import { useEffect } from "react"
import { reportError } from "@/shared/lib/error-logger"
import { ErrorState } from "@/shared/ui/ErrorState"

export default function StockOutError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string }
  unstable_retry: () => void
}) {
  useEffect(() => {
    reportError(error, "error", { boundary: "stock-out" })
  }, [error])

  return (
    <div className="flex min-h-[50vh] items-center justify-center p-6">
      <ErrorState
        title="Stock Out failed to load"
        description={error.message || "Something went wrong while loading stock out records."}
        onRetry={() => unstable_retry()}
      />
    </div>
  )
}
