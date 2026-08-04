"use client"

type ErrorLevel = "error" | "warning" | "info"

interface ErrorReport {
  id: string
  level: ErrorLevel
  message: string
  stack?: string
  url: string
  timestamp: string
  userAgent: string
}

const STORAGE_KEY = "inventory_error_logs"
const MAX_LOGS = 50

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

function getLogs(): ErrorReport[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveLogs(logs: ErrorReport[]) {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logs.slice(-MAX_LOGS)))
  } catch {
    // storage full or unavailable
  }
}

export function reportError(
  error: Error | unknown,
  level: ErrorLevel = "error",
  extra?: Record<string, unknown>,
) {
  const err = error instanceof Error ? error : new Error(String(error))

  const report: ErrorReport = {
    id: generateId(),
    level,
    message: err.message,
    stack: err.stack,
    url: typeof window !== "undefined" ? window.location.href : "",
    timestamp: new Date().toISOString(),
    userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "",
  }

  // Console output
  if (level === "error") {
    console.error("[ErrorReport]", report.message, extra ?? "", report.stack)
  } else if (level === "warning") {
    console.warn("[ErrorReport]", report.message, extra)
  } else {
    console.info("[ErrorReport]", report.message, extra)
  }

  // Persist locally
  const logs = getLogs()
  logs.push(report)
  saveLogs(logs)

  // Send to remote endpoint if configured
  const endpoint = process.env.NEXT_PUBLIC_ERROR_ENDPOINT
  if (endpoint && typeof window !== "undefined") {
    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...report, ...extra }),
      keepalive: true,
    }).catch(() => {
      // silently fail — error logging should never break the app
    })
  }
}


