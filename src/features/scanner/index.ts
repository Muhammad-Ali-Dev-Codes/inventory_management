export type { ScannedProduct } from "./types"

export { scannerService } from "./services/scanner-service"
export { scannerRepo } from "./repositories/scanner-repo"

export { useScanner } from "./hooks"
export type { UseScannerReturn } from "./hooks"

export { ScannerOverlay, BarcodeSearchField } from "./components"
