import JsBarcode from "jsbarcode"
import QRCode from "qrcode"
import type { Product } from "../types"

export function getLabelValue(product: Pick<Product, "sku" | "barcode">): string {
  return product.barcode?.trim() || product.sku
}

export function getQrValue(product: Pick<Product, "sku" | "qr_code">): string {
  return product.qr_code?.trim() || product.sku
}

export function getLabelFileName(
  product: Pick<Product, "sku" | "name">,
  kind: "barcode" | "qrcode",
): string {
  const base = product.sku || product.name || "product"
  const slug = base.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "")
  return `${slug}-${kind}`
}

export function generateBarcodeSvg(value: string): string {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg")
  JsBarcode(svg, value, {
    format: "CODE128",
    width: 2,
    height: 60,
    displayValue: true,
    margin: 4,
    font: "monospace",
    fontSize: 14,
  })
  return new XMLSerializer().serializeToString(svg)
}

export async function generateQrCodeDataUrl(value: string): Promise<string> {
  return await new Promise<string>((resolve, reject) => {
    QRCode.toDataURL(
      value,
      {
        width: 160,
        margin: 1,
        errorCorrectionLevel: "M",
      },
      (err, url) => {
        if (err) reject(err)
        else resolve(url)
      },
    )
  })
}

function triggerDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function downloadBarcodePng(
  product: Pick<Product, "sku" | "barcode" | "name">,
): void {
  const value = getLabelValue(product)
  const svg = generateBarcodeSvg(value)

  const wrapper = document.createElement("div")
  wrapper.style.position = "absolute"
  wrapper.style.left = "-9999px"
  document.body.appendChild(wrapper)
  wrapper.innerHTML = svg

  const svgEl = wrapper.querySelector("svg")
  if (!svgEl) {
    document.body.removeChild(wrapper)
    return
  }

  const canvas = document.createElement("canvas")
  const rect = svgEl.getBoundingClientRect()
  canvas.width = rect.width || 300
  canvas.height = rect.height || 80
  const ctx = canvas.getContext("2d")
  if (!ctx) {
    document.body.removeChild(wrapper)
    return
  }

  const xml = new XMLSerializer().serializeToString(svgEl)
  const svgBlob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" })
  const img = new Image()
  img.onload = () => {
    ctx.fillStyle = "#ffffff"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    document.body.removeChild(wrapper)
    canvas.toBlob((blob) => {
      if (blob) triggerDownload(blob, `${getLabelFileName(product, "barcode")}.png`)
    }, "image/png")
  }
  img.src = URL.createObjectURL(svgBlob)
  URL.revokeObjectURL(img.src)
}

export function downloadQrPng(
  product: Pick<Product, "sku" | "qr_code" | "name">,
): void {
  const value = getQrValue(product)
  generateQrCodeDataUrl(value).then((dataUrl) => {
    const blob = dataUrlToBlob(dataUrl)
    triggerDownload(blob, `${getLabelFileName(product, "qrcode")}.png`)
  })
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(",")
  const mime = header.match(/:(.*?);/)?.[1] ?? "image/png"
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return new Blob([bytes], { type: mime })
}
