"use client"

import { useMemo } from "react"
import { generateBarcodeSvg } from "../../utils/label-utils"

interface ProductBarcodeProps {
  value: string
  className?: string
}

export function ProductBarcode({ value, className }: ProductBarcodeProps) {
  const svg = useMemo(
    () => (value ? generateBarcodeSvg(value) : null),
    [value],
  )

  if (!svg) {
    return (
      <p className={`text-sm text-gray-400 ${className ?? ""}`}>No barcode</p>
    )
  }

  return (
    <div
      className={`w-full bg-white rounded-lg flex justify-center ${className ?? ""}`}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}
