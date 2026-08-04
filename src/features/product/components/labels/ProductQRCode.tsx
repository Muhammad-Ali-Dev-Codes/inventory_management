"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { RefreshCw } from "lucide-react"
import { generateQrCodeDataUrl } from "../../utils/label-utils"

interface ProductQRCodeProps {
  value: string
  className?: string
}

interface QrState {
  value: string
  url: string
}

export function ProductQRCode({ value, className }: ProductQRCodeProps) {
  const [result, setResult] = useState<QrState | null>(null)

  useEffect(() => {
    if (!value) return
    let cancelled = false
    generateQrCodeDataUrl(value).then((url) => {
      if (!cancelled) setResult({ value, url })
    })
    return () => {
      cancelled = true
    }
  }, [value])

  if (!value) {
    return (
      <p className={`text-sm text-gray-400 ${className ?? ""}`}>No QR code</p>
    )
  }

  const isLoading = result?.value !== value
  if (isLoading) {
    return (
      <div
        className={`w-40 h-40 flex items-center justify-center ${className ?? ""}`}
      >
        <RefreshCw className="h-5 w-5 text-gray-300 animate-spin" />
      </div>
    )
  }

  return (
    <Image
      src={result.url}
      alt={`QR code for ${value}`}
      width={160}
      height={160}
      unoptimized
      className={`w-40 h-40 border border-gray-200 rounded-lg ${className ?? ""}`}
    />
  )
}
