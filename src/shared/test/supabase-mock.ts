import { vi, type Mock } from "vitest"

export interface ChainOptions {
  data?: unknown
  error?: Error | null
  count?: number | null
}

/**
 * Builds a thenable PostgREST-style query chain for repo unit tests.
 * Each method returns the chain; awaiting resolves to ChainOptions.
 */
export function buildSupabaseChain(options: ChainOptions = {}) {
  const chain: Record<string, Mock> = {}

  const methods = [
    "select",
    "eq",
    "or",
    "ilike",
    "order",
    "range",
    "limit",
    "maybeSingle",
    "single",
    "insert",
    "update",
    "delete",
    "not",
    "gt",
    "in",
    "rpc",
  ]

  for (const m of methods) {
    chain[m] = vi.fn(() => chain)
  }

  chain.from = vi.fn(() => chain)

  chain.then = ((
    resolve: (v: unknown) => void,
  ) =>
    resolve({
      data: options.data ?? [],
      error: options.error ?? null,
      count: options.count ?? null,
    })) as unknown as Mock

  return chain
}

export function resolveChainWith(value: unknown) {
  return ((resolve: (v: unknown) => void) => resolve(value)) as unknown as Mock
}
