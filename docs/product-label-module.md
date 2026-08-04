# Product Label & Hybrid Identification Module (Phase 10)

## Overview

Replaces the on-the-fly label generation approach with a **hybrid product identification system**:

- **DB stores only text values** — `sku`, `barcode`, `qr_code`. Never stores images or URLs.
- **Images are generated on demand and never stored** — barcode SVG (jsbarcode) and QR data-URL (qrcode) are produced client-side.
- **MVP rule:** when `barcode` is left blank it defaults to `sku`; when `qr_code` is left blank it defaults to `sku`.

## Dependencies

- `jsbarcode` ^3.12.3 — CODE128 barcode SVG generation
- `qrcode` ^1.5.4 (+ `@types/qrcode`) — QR PNG data-URL generation
- `html5-qrcode` ^2.3.8 — camera-based scanning

## Auto-Identification (Service Layer)

`productService.create()` in `src/features/product/services/product-service.ts`:

1. If `sku` is blank → `generateUniqueSku(storeId, name)` derives a base from the product name (normalized, uppercased, dashed) and appends `-NN` suffixes until unique against `productRepo.listSkus(storeId)`.
2. `barcode = input.barcode?.trim() || sku`
3. `qr_code = input.qr_code?.trim() || sku`

The Zod schema now allows a blank `sku` (auto-generation); `CreateProductInput.sku` remains required because the service always resolves a value before insert.

## Label Generation Utilities

`src/features/product/utils/label-utils.ts`:

| Function | Purpose |
|---|---|
| `getLabelValue(product)` | barcode value, falling back to sku |
| `getQrValue(product)` | qr_code value, falling back to sku |
| `getLabelFileName(product, kind)` | slugged download filename |
| `generateBarcodeSvg(value)` | CODE128 SVG string (jsbarcode) |
| `generateQrCodeDataUrl(value)` | PNG data URL (qrcode) |
| `downloadBarcodePng(product)` | renders SVG off-screen → PNG canvas → download |
| `downloadQrPng(product)` | data URL → blob → download |

`src/features/product/utils/sku-utils.ts`: `normalizeSkuText`, `generateSkuBase`, `buildSku`, `isSkuEmpty`.

## Label Components

`src/features/product/components/labels/`:

- **ProductBarcode** — renders the barcode SVG via `dangerouslySetInnerHTML`; shows "No barcode" when value is empty.
- **ProductQRCode** — async data-URL render with a spinner; "No QR code" when empty.
- **ProductLabel** — card with both codes, a **Print Label** button and per-code **Download PNG** buttons.

### Print approach

Printing uses the current document (not `window.open`), so the bundled libraries remain in scope:

1. Appends a hidden `#print-label-root` div containing the barcode SVG.
2. Injects a `#print-label-style` `<style>` with `@media print { body * { visibility: hidden } #print-label-root, #print-label-root * { visibility: visible } }`.
3. Loads the QR data URL into the root, calls `window.print()`.
4. Cleans up on `afterprint`.

## Scanner Module

`src/features/scanner/`:

```
features/scanner/
├── types/index.ts            — ScannedProduct
├── constants/index.ts        — SCANNER_CONFIG (fps, qrbox)
├── repositories/scanner-repo.ts — findByBarcodeOrQr, findBySku
├── services/scanner-service.ts  — lookup, lookupBySku
├── hooks/useScanner.ts       — Html5Qrcode lifecycle (start/stop)
├── components/ScannerOverlay.tsx      — camera modal
├── components/BarcodeSearchField.tsx  — input + scan button + manual lookup
├── hooks/index.ts
├── components/index.ts
└── index.ts
```

- **Camera scanning** via `useScanner` (`Html5Qrcode`, `facingMode: "environment"`). On successful decode it stops the camera and invokes the callback with the decoded value.
- **Manual lookup** by typing barcode / QR / SKU then Enter (or the Scan button). Hardware scanners type fast and end with `\n`, which auto-submits.
- **Lookup** runs `scannerRepo.findByBarcodeOrQr` (`or(barcode.eq.,qr_code.eq.)`) scoped to `storeId`.

## Integration Points

| Location | What was added |
|---|---|
| `ProductDetails.tsx` | `<ProductLabel product={product} />` section |
| `ProductTable.tsx` | Barcode icon indicator in the Barcode column |
| `ProductForm.tsx` | "Generate" SKU button (create mode) + "leave blank" helper texts |
| `StockInForm.tsx` | `BarcodeSearchField` → sets `product_id` on match |
| `StockOutForm.tsx` | `BarcodeSearchField` → sets `product_id` and refreshes available stock |

## Tests

- `src/features/product/utils/__tests__/sku-utils.test.ts` (11 tests)
- `src/features/product/utils/__tests__/label-utils.test.ts` (7 tests)

Note: `generateBarcodeSvg`/`generateQrCodeDataUrl` are excluded from tests because jsbarcode/qrcode need a real canvas 2D context (jsdom lacks it without the `canvas` package); they are covered by the browser UI.

## File Structure Summary

```
features/product/
├── utils/
│   ├── sku-utils.ts
│   ├── label-utils.ts
│   └── __tests__/sku-utils.test.ts, label-utils.test.ts
├── components/labels/
│   ├── ProductBarcode.tsx
│   ├── ProductQRCode.tsx
│   ├── ProductLabel.tsx
│   └── index.ts
features/scanner/   (see tree above)
```
