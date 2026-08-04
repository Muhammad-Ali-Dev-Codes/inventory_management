"use client"

import { useCallback, useMemo } from "react"
import { Button } from "@/shared/ui/Button"
import { Download, Printer } from "lucide-react"
import { ProductBarcode } from "./ProductBarcode"
import { ProductQRCode } from "./ProductQRCode"
import {
  getLabelValue,
  getQrValue,
  generateBarcodeSvg,
  generateQrCodeDataUrl,
  downloadBarcodePng,
  downloadQrPng,
} from "../../utils/label-utils"
import type { Product } from "../../types"
import { reportError } from "@/shared/lib/error-logger"

interface ProductLabelProps {
  product: Product
}

const PRINT_ROOT_ID = "print-label-root"
const PRINT_STYLE_ID = "print-label-style"

export function ProductLabel({ product }: ProductLabelProps) {
  const labelValue = useMemo(() => getLabelValue(product), [product])
  const qrValue = useMemo(() => getQrValue(product), [product])

  const handleDownloadBarcode = useCallback(() => {
    downloadBarcodePng(product)
  }, [product])

  const handleDownloadQr = useCallback(() => {
    downloadQrPng(product)
  }, [product])

  const handlePrint = useCallback(() => {
    const existing = document.getElementById(PRINT_ROOT_ID)
    existing?.remove()

    const root = document.createElement("div")
    root.id = PRINT_ROOT_ID

    const label = document.createElement("div")
    label.className = "label"

    const nameEl = document.createElement("div")
    nameEl.className = "name"
    nameEl.textContent = product.name

    const skuEl = document.createElement("div")
    skuEl.className = "sku"
    skuEl.textContent = `SKU: ${product.sku}`

    const barcodeEl = document.createElement("div")
    barcodeEl.className = "barcode"
    barcodeEl.innerHTML = generateBarcodeSvg(labelValue)

    const qrEl = document.createElement("div")
    qrEl.className = "qr"

    label.append(nameEl, skuEl, barcodeEl, qrEl)
    root.appendChild(label)
    document.body.appendChild(root)

    const style = document.createElement("style")
    style.id = PRINT_STYLE_ID
    style.textContent = `
      @media print {
        body * { visibility: hidden; }
        #${PRINT_ROOT_ID}, #${PRINT_ROOT_ID} * { visibility: visible; }
        #${PRINT_ROOT_ID} {
          position: absolute; left: 0; top: 0; width: 100%;
        }
      }
      .label { font-family: -apple-system, "Segoe UI", Arial, sans-serif; }
      .label .name { font-size: 16px; font-weight: 600; margin: 8px 0 4px; }
      .label .sku { font-size: 12px; color: #555; font-family: monospace; }
      .label .barcode { width: 100%; margin: 8px 0; text-align: center; }
      .label .barcode svg { max-width: 100%; height: auto; }
      .label .qr { text-align: center; margin: 8px 0; }
    `
    document.head.appendChild(style)

    const cleanup = () => {
      document.getElementById(PRINT_ROOT_ID)?.remove()
      document.getElementById(PRINT_STYLE_ID)?.remove()
    }

    generateQrCodeDataUrl(qrValue)
      .then((url) => {
        const img = document.createElement("img")
        img.src = url
        img.width = 140
        img.height = 140
        img.alt = "QR"
        qrEl.appendChild(img)
        window.addEventListener("afterprint", cleanup, { once: true })
        window.print()
      })
      .catch((err) => {
        reportError(err, "error", { context: "qr-generation" })
        cleanup()
      })
  }, [product, labelValue, qrValue])

  return (
    <div className="rounded-xl border border-gray-200 bg-white">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <h3 className="text-base font-semibold text-gray-900">
          Product Labels
        </h3>
        <Button variant="secondary" size="sm" onClick={handlePrint}>
          <Printer className="h-4 w-4" />
          Print Label
        </Button>
      </div>

      <div className="px-6 py-5 grid sm:grid-cols-2 gap-6">
        <div className="flex flex-col items-center gap-3">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            Barcode
          </p>
          <ProductBarcode value={labelValue} />
          <p className="text-xs text-gray-500 font-mono">{labelValue}</p>
          <Button variant="ghost" size="sm" onClick={handleDownloadBarcode}>
            <Download className="h-4 w-4" />
            Download PNG
          </Button>
        </div>

        <div className="flex flex-col items-center gap-3">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            QR Code
          </p>
          <ProductQRCode value={qrValue} />
          <p className="text-xs text-gray-500 font-mono">{qrValue}</p>
          <Button variant="ghost" size="sm" onClick={handleDownloadQr}>
            <Download className="h-4 w-4" />
            Download PNG
          </Button>
        </div>
      </div>
    </div>
  )
}
