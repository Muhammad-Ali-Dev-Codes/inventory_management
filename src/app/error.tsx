"use client"

import { useEffect } from "react"
import { reportError } from "@/shared/lib/error-logger"
import { ErrorState } from "@/shared/ui/ErrorState"

export default function Error({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string }
  unstable_retry: () => void
}) {
  useEffect(() => {
    reportError(error, "error", { boundary: "root" })
  }, [error])

  return (
    <div className="flex min-h-full items-center justify-center p-6">
      <ErrorState onRetry={() => unstable_retry()} />
    </div>
  )
}
