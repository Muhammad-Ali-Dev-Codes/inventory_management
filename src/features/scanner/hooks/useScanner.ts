"use client"

import { useCallback, useRef, useState } from "react"
import type { Html5Qrcode } from "html5-qrcode"
import { SCANNER_CONFIG } from "../constants"

const SCANNER_ELEMENT_ID = "product-scanner-region"

export interface UseScannerReturn {
  isScanning: boolean
  isError: boolean
  errorMessage: string
  start: () => Promise<void>
  stop: () => Promise<void>
}

/**
 * Lifecycle for a camera scanner backed by `html5-qrcode`.
 *
 * Camera cleanup is handled defensively:
 * - `stop()` captures the instance into a local variable and nulls the ref
 *   synchronously, so concurrent stop calls can never race on a stale ref.
 * - `scanner.stop()` throws if the scanner is not in the running state, and
 *   `scanner.clear()` throws if a scan is ongoing, so each is attempted in
 *   its own try/catch to guarantee the camera is released.
 * - A `disposedRef` flag ensures a `start()` that was cancelled mid-flight
 *   (React StrictMode double-mount, or closing while the permission prompt
 *   is open) releases its camera once the pending `start()` resolves.
 */
export function useScanner(
  onDetected: (value: string) => void,
): UseScannerReturn {
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const disposedRef = useRef(false)
  const [isScanning, setIsScanning] = useState(false)
  const [isError, setIsError] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")

  const stop = useCallback(async () => {
    disposedRef.current = true
    const scanner = scannerRef.current
    scannerRef.current = null

    if (!scanner) {
      setIsScanning(false)
      return
    }

    try {
      await scanner.stop()
    } catch {
      // not scanning / already stopped
    }
    try {
      await scanner.clear()
    } catch {
      // already cleared
    }
    setIsScanning(false)
  }, [])

  const start = useCallback(async () => {
    if (scannerRef.current) return
    disposedRef.current = false
    setIsError(false)
    setErrorMessage("")

    try {
      // html5-qrcode is a heavy camera library — load it only when the user
      // actually starts the scanner so stock forms don't pay the bundle cost.
      const { Html5Qrcode } = await import("html5-qrcode")

      const scanner = new Html5Qrcode(SCANNER_ELEMENT_ID)
      scannerRef.current = scanner

      await scanner.start(
        { facingMode: "environment" },
        { fps: SCANNER_CONFIG.fps, qrbox: SCANNER_CONFIG.qrbox },
        (decodedText) => {
          onDetected(decodedText)
          void stop()
        },
        () => {
          // frame not decoded, ignore
        },
      )

      if (disposedRef.current) {
        // Component unmounted (or was stopped) while the camera was starting.
        await Promise.resolve(scanner.stop()).catch(() => {})
        await Promise.resolve(scanner.clear()).catch(() => {})
        scannerRef.current = null
        return
      }

      setIsScanning(true)
    } catch (err) {
      setIsError(true)
      setErrorMessage(
        err instanceof Error ? err.message : "Unable to start camera",
      )
      scannerRef.current = null
    }
  }, [onDetected, stop])

  return { isScanning, isError, errorMessage, start, stop }
}
