const WINDOW_MS = 60_000;
const MAX_ATTEMPTS = 5;
const WINDOW_SECONDS = Math.ceil(WINDOW_MS / 1000);

// ---------------------------------------------------------------------------
// Upstash Redis (REST API) — persistent, shared across instances
// ---------------------------------------------------------------------------

const UPSTASH_URL = process.env.UPSTASH_REDIS_REST_URL;
const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

async function upstashCommand(...args: string[]): Promise<string | null> {
  if (!UPSTASH_URL || !UPSTASH_TOKEN) return null;
  const res = await fetch(UPSTASH_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${UPSTASH_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.result ?? null;
}

async function upstashCheck(
  key: string,
): Promise<{ ok: true } | { ok: false; message: string } | null> {
  const count = await upstashCommand("INCR", `ratelimit:${key}`);
  if (count === null) return null; // fall through to in-memory

  if (Number(count) === 1) {
    await upstashCommand("EXPIRE", `ratelimit:${key}`, String(WINDOW_SECONDS));
  }

  if (Number(count) > MAX_ATTEMPTS) {
    const ttl = await upstashCommand("TTL", `ratelimit:${key}`);
    const seconds = Math.max(Number(ttl), 1);
    return {
      ok: false,
      message: `Too many attempts. Please try again in ${seconds}s.`,
    };
  }
  return { ok: true };
}

// ---------------------------------------------------------------------------
// In-memory fallback (local dev / no Upstash configured)
// ---------------------------------------------------------------------------

interface Bucket {
  attempts: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

function memCleanup() {
  const now = Date.now();
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt < now) buckets.delete(key);
  }
}

function memCheck(
  key: string,
): { ok: true } | { ok: false; message: string } {
  const now = Date.now();
  memCleanup();

  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { attempts: 1, resetAt: now + WINDOW_MS });
    return { ok: true };
  }

  bucket.attempts += 1;
  if (bucket.attempts > MAX_ATTEMPTS) {
    const seconds = Math.ceil((bucket.resetAt - now) / 1000);
    return {
      ok: false,
      message: `Too many attempts. Please try again in ${seconds}s.`,
    };
  }
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Extracts the client IP from a Headers object.
 *
 * We take the LAST entry of `x-forwarded-for` rather than the first: proxies
 * APPEND the real client address, so the leftmost value is attacker-supplied
 * while the rightmost is the address added by the trusted edge that accepted
 * the connection. Falls back to `x-real-ip`, then "unknown".
 */
export function getClientIp(headerList: Headers): string {
  const forwarded = headerList.get("x-forwarded-for");
  if (forwarded) {
    const hops = forwarded
      .split(",")
      .map((hop) => hop.trim())
      .filter(Boolean);
    if (hops.length > 0) return hops[hops.length - 1];
  }
  return headerList.get("x-real-ip")?.trim() || "unknown";
}

export async function checkRateLimit(
  key: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  // Try Upstash first, fall back to in-memory
  const upstash = await upstashCheck(key);
  if (upstash !== null) return upstash;

  return memCheck(key);
}
