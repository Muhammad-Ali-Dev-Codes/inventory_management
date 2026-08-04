import { beforeEach, describe, expect, it, vi } from "vitest"
import type { NextRequest } from "next/server"

const mocks = vi.hoisted(() => ({
  mockUser: undefined as unknown,
  nextNext: vi.fn(),
  nextRedirect: vi.fn(),
}))

vi.mock("next/server", () => ({
  NextResponse: {
    next: (opts?: unknown) => {
      mocks.nextNext(opts)
      return { cookies: { set: vi.fn() } }
    },
    redirect: (url: URL) => mocks.nextRedirect(url),
  },
}))

vi.mock("@/shared/lib/env", () => ({
  getSupabaseUrl: () => "https://example.supabase.co",
  getSupabaseAnonKey: () => "test-anon-key",
}))

vi.mock("@supabase/ssr", () => ({
  createServerClient: vi.fn(() => ({
    auth: {
      getUser: async () => ({ data: { user: mocks.mockUser }, error: null }),
    },
  })),
}))

import { proxy } from "../../../../proxy"

function makeRequest(pathname: string): NextRequest {
  return {
    nextUrl: {
      pathname,
      clone: () => new URL(`http://localhost${pathname}`),
    },
    cookies: {
      getAll: () => [],
      set: vi.fn(),
    },
  } as unknown as NextRequest
}

function redirectedPathname(): string | null {
  const call = mocks.nextRedirect.mock.calls[0]
  if (!call || !(call[0] instanceof URL)) return null
  return call[0].pathname
}

describe("auth proxy redirect matrix", () => {
  beforeEach(() => {
    mocks.mockUser = undefined
    mocks.nextNext.mockClear()
    mocks.nextRedirect.mockClear()
  })

  describe("logged out", () => {
    it("allows the public landing page", async () => {
      const res = await proxy(makeRequest("/"))
      expect(mocks.nextRedirect).not.toHaveBeenCalled()
      expect(res).toBeDefined()
    })

    it("redirects /dashboard to /login", async () => {
      await proxy(makeRequest("/dashboard"))
      expect(redirectedPathname()).toBe("/login")
    })

    it("redirects an app route to /login", async () => {
      await proxy(makeRequest("/products"))
      expect(redirectedPathname()).toBe("/login")
    })

    it("redirects /login itself to /login when logged out is NOT triggered (public)", async () => {
      await proxy(makeRequest("/login"))
      expect(mocks.nextRedirect).not.toHaveBeenCalled()
    })
  })

  describe("logged in", () => {
    beforeEach(() => {
      mocks.mockUser = { id: "u1", email: "owner@example.com" }
    })

    it("redirects /login to /", async () => {
      await proxy(makeRequest("/login"))
      expect(redirectedPathname()).toBe("/")
    })

    it("redirects /register to /", async () => {
      await proxy(makeRequest("/register"))
      expect(redirectedPathname()).toBe("/")
    })

    it("allows app routes through", async () => {
      const res = await proxy(makeRequest("/dashboard"))
      expect(mocks.nextRedirect).not.toHaveBeenCalled()
      expect(res).toBeDefined()
    })

    it("allows the landing page through", async () => {
      await proxy(makeRequest("/"))
      expect(mocks.nextRedirect).not.toHaveBeenCalled()
    })
  })

  describe("api bypass", () => {
    it("passes /api/health through without a session", async () => {
      mocks.mockUser = undefined
      await proxy(makeRequest("/api/health"))
      expect(mocks.nextRedirect).not.toHaveBeenCalled()
    })
  })
})
