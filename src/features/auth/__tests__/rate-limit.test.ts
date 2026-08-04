import { describe, it, expect, beforeEach, afterEach, vi } from "vitest"
import { checkRateLimit, getClientIp } from "../services/rate-limit"

describe("getClientIp", () => {
  it("takes the LAST x-forwarded-for hop (edge-trusted, not attacker-spoofable)", () => {
    const headers = new Headers({
      "x-forwarded-for": "203.0.113.9, 10.0.0.2, 198.51.100.7",
    })
    expect(getClientIp(headers)).toBe("198.51.100.7")
  })

  it("falls back to x-real-ip when x-forwarded-for is missing", () => {
    const headers = new Headers({ "x-real-ip": "198.51.100.7" })
    expect(getClientIp(headers)).toBe("198.51.100.7")
  })

  it("returns unknown when no IP headers are present", () => {
    expect(getClientIp(new Headers())).toBe("unknown")
  })

  it("handles a single-hop x-forwarded-for with surrounding whitespace", () => {
    const headers = new Headers({ "x-forwarded-for": "  198.51.100.7  " })
    expect(getClientIp(headers)).toBe("198.51.100.7")
  })

  it("does not trust a leftmost attacker-supplied spoofed address", () => {
    const headers = new Headers({
      "x-forwarded-for": "6.6.6.6, 198.51.100.7",
    })
    expect(getClientIp(headers)).not.toBe("6.6.6.6")
    expect(getClientIp(headers)).toBe("198.51.100.7")
  })
})

describe("checkRateLimit", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("allows the first attempt", async () => {
    expect(await checkRateLimit("ip-a")).toEqual({ ok: true })
  })

  it("allows attempts up to the cap and blocks beyond it", async () => {
    const results: Array<{ ok: boolean }> = []
    for (let i = 0; i < 6; i += 1) {
      results.push(await checkRateLimit("ip-b"))
    }
    expect(results.slice(0, 5)).toEqual([
      { ok: true },
      { ok: true },
      { ok: true },
      { ok: true },
      { ok: true },
    ])
    expect(results[5].ok).toBe(false)
  })

  it("returns a retry-in message with remaining seconds when blocked", async () => {
    for (let i = 0; i < 6; i += 1) await checkRateLimit("ip-c")
    const result = await checkRateLimit("ip-c")
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.message).toMatch(/Too many attempts/)
      expect(result.message).toMatch(/\d+s/)
    }
  })

  it("does not block a different key after another key is blocked", async () => {
    for (let i = 0; i < 6; i += 1) await checkRateLimit("ip-d")
    expect(await checkRateLimit("ip-e")).toEqual({ ok: true })
  })

  it("resets the window after WINDOW_MS elapses", async () => {
    for (let i = 0; i < 6; i += 1) await checkRateLimit("ip-f")
    expect((await checkRateLimit("ip-f")).ok).toBe(false)

    vi.advanceTimersByTime(60_001)
    expect(await checkRateLimit("ip-f")).toEqual({ ok: true })
  })
})
