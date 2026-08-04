"use client"

import { useEffect } from "react"
import { reportError } from "@/shared/lib/error-logger"
import { ErrorState } from "@/shared/ui/ErrorState"

export default function DashboardError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string }
  unstable_retry: () => void
}) {
  useEffect(() => {
    reportError(error, "error", { boundary: "dashboard" })
  }, [error])

  return (
    <div className="flex min-h-[50vh] items-center justify-center p-6">
      <ErrorState
        title="Dashboard failed to load"
        description={error.message || "Something went wrong while loading the dashboard."}
        onRetry={() => unstable_retry()}
      />
    </div>
  )
}
