"use client"

import { useCallback, useRef, useState } from "react"
import { useStoreId } from "@/shared/hooks/useStoreId"
import { Input } from "@/shared/ui/Input"
import { Button } from "@/shared/ui/Button"
import { ScanLine, X } from "lucide-react"
import { useScanner } from "../hooks/useScanner"
import { ScannerOverlay } from "./ScannerOverlay"
import { scannerService } from "../services/scanner-service"
import type { ScannedProduct } from "../types"

interface BarcodeSearchFieldProps {
  onProductFound: (product: ScannedProduct) => void
  onManualLookup?: (value: string) => void
  product: ScannedProduct | null
}

export function BarcodeSearchField({
  onProductFound,
  onManualLookup,
  product,
}: BarcodeSearchFieldProps) {
  const storeId = useStoreId()
  const [value, setValue] = useState("")
  const [isOpen, setIsOpen] = useState(false)
  const [isLookingUp, setIsLookingUp] = useState(false)
  const [notFound, setNotFound] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleDetected = useCallback(
    (decoded: string) => {
      setValue(decoded)
      setNotFound(false)
      if (!storeId) return
      scannerService
        .lookup(storeId, decoded)
        .then((p) => {
          if (p) {
            onProductFound(p)
            setIsOpen(false)
          } else {
            setNotFound(true)
          }
        })
        .catch(() => setNotFound(true))
    },
    [storeId, onProductFound],
  )

  const scanner = useScanner(handleDetected)

  const handleManualSubmit = useCallback(
    async (raw: string) => {
      const query = raw.trim()
      if (!query || !storeId) return
      setIsLookingUp(true)
      setNotFound(false)
      try {
        const product = await scannerService.lookup(storeId, query)
        if (product) {
          onProductFound(product)
          onManualLookup?.(query)
          setIsOpen(false)
        } else {
          setNotFound(true)
        }
      } finally {
        setIsLookingUp(false)
      }
    },
    [storeId, onProductFound, onManualLookup],
  )

  return (
    <div className="space-y-2">
      <div className="flex items-end gap-2">
        <Input
          ref={inputRef}
          label="Barcode / QR Code"
          placeholder="Scan or type a barcode, QR code, or SKU"
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            setNotFound(false)
            // Auto-submit on scanner-style rapid input (hardware scanners type fast)
            if (e.target.value.length > 4 && e.target.value.endsWith("\n")) {
              void handleManualSubmit(e.target.value.slice(0, -1))
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              void handleManualSubmit(value)
            }
          }}
        />
        <Button
          type="button"
          variant="secondary"
          onClick={() => setIsOpen(true)}
        >
          <ScanLine className="h-4 w-4" />
          Scan
        </Button>
        {value && (
          <button
            type="button"
            onClick={() => {
              setValue("")
              setNotFound(false)
              inputRef.current?.focus()
            }}
            className="p-2 text-gray-400 hover:text-gray-600"
            aria-label="Clear barcode"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {isLookingUp && (
        <p className="text-sm text-gray-500">Looking up...</p>
      )}
      {notFound && (
        <p className="text-sm text-red-600">
          No product found for that value.
        </p>
      )}
      {product && (
        <p className="text-sm text-green-600">
          Found: <span className="font-medium">{product.name}</span> (
          {product.sku})
        </p>
      )}

      {isOpen && (
        <ScannerOverlay
          scanner={scanner}
          onClose={() => {
            setIsOpen(false)
            void scanner.stop()
          }}
        />
      )}
    </div>
  )
}
