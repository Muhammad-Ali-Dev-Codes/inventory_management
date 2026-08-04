"use client"

type MetricName = "FCP" | "LCP" | "FID" | "CLS" | "TTFB" | "INP"

interface WebVitalMetric {
  name: MetricName
  value: number
  rating: "good" | "needs-improvement" | "poor"
  delta: number
  id: string
  url: string
  timestamp: string
}

function getRating(name: MetricName, value: number): "good" | "needs-improvement" | "poor" {
  const thresholds: Record<MetricName, [number, number]> = {
    FCP: [1800, 3000],
    LCP: [2500, 4000],
    FID: [100, 300],
    CLS: [0.1, 0.25],
    TTFB: [800, 1800],
    INP: [200, 500],
  }
  const [good, poor] = thresholds[name] ?? [0, 0]
  if (value <= good) return "good"
  if (value <= poor) return "needs-improvement"
  return "poor"
}

function sendMetric(metric: WebVitalMetric) {
  // Console in dev
  if (process.env.NODE_ENV === "development") {
    const color = metric.rating === "good" ? "green" : metric.rating === "needs-improvement" ? "orange" : "red"
    console.log(
      `%c${metric.name} ${metric.value.toFixed(1)} (${metric.rating})`,
      `color: ${color}; font-weight: bold`,
    )
  }

  // Send to endpoint if configured
  const endpoint = process.env.NEXT_PUBLIC_VITALS_ENDPOINT
  if (endpoint && typeof navigator !== "undefined" && navigator.sendBeacon) {
    navigator.sendBeacon(endpoint, JSON.stringify(metric))
  }
}

function onMetric(callback: (metric: WebVitalMetric) => void) {
  if (typeof window === "undefined" || !("PerformanceObserver" in window)) return

  let clsId = ""
  let clsValue = 0

  // CLS (needs to accumulate across layout shifts)
  try {
    const clsObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!(entry as PerformanceEntry & { hadRecentInput?: boolean }).hadRecentInput) {
          clsValue += (entry as PerformanceEntry & { value?: number }).value ?? 0
          clsId = (entry as PerformanceEntry & { id?: string }).id ?? ""
        }
      }
    })
    clsObserver.observe({ type: "layout-shift", buffered: true })
  } catch {
    // not supported
  }

  // Report on page hide
  const reportCls = () => {
    if (clsValue > 0) {
      callback({
        name: "CLS",
        value: clsValue,
        rating: getRating("CLS", clsValue),
        delta: clsValue,
        id: clsId,
        url: window.location.href,
        timestamp: new Date().toISOString(),
      })
    }
  }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") reportCls()
  })
  window.addEventListener("beforeunload", reportCls)

  // FCP, LCP, TTFB via PerformanceObserver
  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      const entryName = entry.name
      let metricName: MetricName
      let value: number

      if (entryName === "first-contentful-paint") {
        metricName = "FCP"
        value = entry.startTime
      } else if (entryName === "largest-contentful-paint") {
        metricName = "LCP"
        value = (entry as PerformanceEntry & { startTime?: number }).startTime ?? entry.startTime
      } else if (entryName === "first-input") {
        metricName = "FID"
        value = (entry as PerformanceEventTiming).processingStart - entry.startTime
      } else if (entryName === "navigation") {
        metricName = "TTFB"
        value = (entry as PerformanceNavigationTiming).responseStart
      } else if (entryName === "longest-interaction") {
        metricName = "INP"
        value = (entry as PerformanceEventTiming).duration
      } else {
        continue
      }

      callback({
        name: metricName,
        value,
        rating: getRating(metricName, value),
        delta: value,
        id: clsId,
        url: window.location.href,
        timestamp: new Date().toISOString(),
      })
    }
  })

  try {
    observer.observe({ type: "paint", buffered: true })
    observer.observe({ type: "largest-contentful-paint", buffered: true })
    observer.observe({ type: "first-input", buffered: true })
    observer.observe({ type: "longest-interaction", buffered: true })
  } catch {
    // partial support
  }
}

let initialized = false

export function reportWebVitals() {
  if (initialized) return
  initialized = true
  onMetric(sendMetric)
}
