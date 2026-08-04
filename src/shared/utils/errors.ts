export function extractErrorMessage(error: unknown): string {
  if (!error) return "Something went wrong"
  if (error instanceof Error) {
    // supabase-js wraps PostgREST RPC (RAISE EXCEPTION) errors as JSON in message
    try {
      const parsed = JSON.parse(error.message) as { message?: string }
      if (parsed.message) return parsed.message
    } catch {
      // not JSON — plain Error message
    }
    return error.message
  }
  return String(error)
}
