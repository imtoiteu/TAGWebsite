/**
 * Fixed-window rate limiter, in memory.
 *
 * ⚠️  SCOPE: this counts per server instance. On a single VPS or a single
 * container it is effective. On a horizontally-scaled or serverless deployment
 * each instance keeps its own counter, so the effective limit multiplies by the
 * instance count.
 *
 * That is an acceptable trade for a contact form — combined with the honeypot
 * it stops casual abuse without adding infrastructure — but if this endpoint
 * ever becomes a target, replace the store with Redis or Vercel KV. The
 * interface below is deliberately narrow so that swap is contained.
 *
 * See docs/ARCHITECTURE.md § Rate limiting.
 */

interface Window {
  count: number
  resetAt: number
}

const WINDOW_MS = 10 * 60 * 1000 // 10 minutes
const MAX_REQUESTS = 5
/** Bounds memory: an attacker rotating IPs cannot grow the map without limit. */
const MAX_TRACKED_KEYS = 10_000

const windows = new Map<string, Window>()

function sweep(now: number): void {
  for (const [key, window] of windows) {
    if (window.resetAt <= now) windows.delete(key)
  }
}

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  /** Seconds until the window resets — sent as `Retry-After`. */
  retryAfter: number
}

export function checkRateLimit(key: string): RateLimitResult {
  const now = Date.now()
  const existing = windows.get(key)

  if (!existing || existing.resetAt <= now) {
    // Only sweep when the map is large, so the common path stays O(1).
    if (windows.size >= MAX_TRACKED_KEYS) sweep(now)

    windows.set(key, { count: 1, resetAt: now + WINDOW_MS })
    return { allowed: true, remaining: MAX_REQUESTS - 1, retryAfter: 0 }
  }

  existing.count += 1
  const retryAfter = Math.max(1, Math.ceil((existing.resetAt - now) / 1000))

  if (existing.count > MAX_REQUESTS) {
    return { allowed: false, remaining: 0, retryAfter }
  }

  return { allowed: true, remaining: MAX_REQUESTS - existing.count, retryAfter }
}

/** Exposed for tests. */
export function resetRateLimits(): void {
  windows.clear()
}
