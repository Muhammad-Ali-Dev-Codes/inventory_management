export function normalizeSkuText(input: string): string {
  return input
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24)
}

export function generateSkuBase(name: string): string {
  const base = normalizeSkuText(name)
  return base || "SKU"
}

export function buildSku(name: string, index: number): string {
  const base = generateSkuBase(name)
  return index === 0 ? base : `${base}-${String(index + 1).padStart(2, "0")}`
}

export function isSkuEmpty(sku?: string): boolean {
  return !sku || sku.trim() === ""
}
