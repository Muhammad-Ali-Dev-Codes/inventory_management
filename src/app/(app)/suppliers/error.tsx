"use client"

import { useEffect } from "react"
import { reportError } from "@/shared/lib/error-logger"
import { ErrorState } from "@/shared/ui/ErrorState"

export default function SuppliersError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string }
  unstable_retry: () => void
}) {
  useEffect(() => {
    reportError(error, "error", { boundary: "suppliers" })
  }, [error])

  return (
    <div className="flex min-h-[50vh] items-center justify-center p-6">
      <ErrorState
        title="Suppliers failed to load"
        description={error.message || "Something went wrong while loading suppliers."}
        onRetry={() => unstable_retry()}
      />
    </div>
  )
}
