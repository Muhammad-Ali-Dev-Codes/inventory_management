"use client"

import { useEffect } from "react"
import { reportError } from "@/shared/lib/error-logger"
import { ErrorState } from "@/shared/ui/ErrorState"

export default function InventoryError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string }
  unstable_retry: () => void
}) {
  useEffect(() => {
    reportError(error, "error", { boundary: "inventory" })
  }, [error])

  return (
    <div className="flex min-h-[50vh] items-center justify-center p-6">
      <ErrorState
        title="Inventory failed to load"
        description={error.message || "Something went wrong while loading inventory."}
        onRetry={() => unstable_retry()}
      />
    </div>
  )
}
