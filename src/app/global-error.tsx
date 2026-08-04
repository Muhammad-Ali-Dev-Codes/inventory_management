"use client"

import { useEffect } from "react"
import { reportError } from "@/shared/lib/error-logger"

export default function GlobalError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string }
  unstable_retry: () => void
}) {
  useEffect(() => {
    reportError(error, "error", { boundary: "global" })
  }, [error])

  return (
    <html lang="en">
      <body className="flex min-h-full flex-col items-center justify-center bg-white p-6 text-center text-gray-900">
        <h1 className="text-lg font-medium">Something went wrong</h1>
        <p className="mt-2 max-w-sm text-sm text-gray-500">
          We couldn&apos;t load this page. Please try again.
        </p>
        <button
          type="button"
          onClick={() => unstable_retry()}
          className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-gray-900 px-4 text-sm font-medium text-white transition-all duration-200 hover:bg-gray-800"
        >
          Try again
        </button>
      </body>
    </html>
  )
}
