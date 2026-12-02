/**
 * Fixed-window, in-memory rate limiter.
 *
 * LIMITATION: state is per server instance. On serverless (Vercel) each
 * instance has its own counters, so this is a best-effort first line of
 * defense. For production, add an edge/WAF rule (Vercel Firewall) or a shared
 * store (e.g. Upstash Redis). See docs/SECURITY.md.
 */

type Bucket = { count: number; resetAt: number }

const buckets = new Map<string, Bucket>()
let lastSweep = Date.now()

export type RateLimitResult = { ok: boolean; remaining: number; retryAfterSeconds: number }

export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  if (process.env.RATE_LIMIT_DISABLED === 'true') {
    return { ok: true, remaining: limit, retryAfterSeconds: 0 }
  }
  const now = Date.now()
  if (now - lastSweep > 60_000) {
    for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k)
    lastSweep = now
  }
  let b = buckets.get(key)
  if (!b || b.resetAt <= now) {
    b = { count: 0, resetAt: now + windowMs }
    buckets.set(key, b)
  }
  b.count++
  const ok = b.count <= limit
  return {
    ok,
    remaining: Math.max(0, limit - b.count),
    retryAfterSeconds: ok ? 0 : Math.ceil((b.resetAt - now) / 1000),
  }
}

/** Best-effort client IP from proxy headers (Vercel sets x-forwarded-for / x-real-ip). */
export function clientIp(headers: Headers): string {
  return (
    headers.get('x-real-ip') || headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  )
}

export const LIMITS = {
  bookingCreate: { limit: 5, windowMs: 10 * 60_000 },
  voucherValidate: { limit: 10, windowMs: 10 * 60_000 },
  publicRead: { limit: 120, windowMs: 60_000 },
  staffAction: { limit: 60, windowMs: 60_000 },
  export: { limit: 10, windowMs: 10 * 60_000 },
} as const

export function __resetRateLimitsForTests() {
  buckets.clear()
}
