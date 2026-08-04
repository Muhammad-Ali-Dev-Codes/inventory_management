"use client"

import { useEffect } from "react"
import { Button } from "@/shared/ui/Button"
import { X } from "lucide-react"
import type { UseScannerReturn } from "../hooks/useScanner"

interface ScannerOverlayProps {
  scanner: UseScannerReturn
  onClose: () => void
}

export function ScannerOverlay({ scanner, onClose }: ScannerOverlayProps) {
  const { start, stop } = scanner

  useEffect(() => {
    void start()
    return () => {
      void stop()
    }
  }, [start, stop])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-white rounded-xl w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900">
            Scan Barcode or QR Code
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
            aria-label="Close scanner"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-4">
          <div
            id="product-scanner-region"
            className="w-full overflow-hidden rounded-lg bg-gray-900"
            aria-label="Camera preview"
          />

          {scanner.isError && (
            <p className="mt-3 text-sm text-red-600">{scanner.errorMessage}</p>
          )}

          {!scanner.isScanning && !scanner.isError && (
            <p className="mt-3 text-sm text-gray-500">
              Starting camera...
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 px-4 py-3 border-t border-gray-100">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </div>
  )
}
