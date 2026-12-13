const buckets = new Map<string, number>();

/**
 * Simple in-memory cooldown rate limiter.
 * Returns { allowed: true } or { allowed: false, retryAfterSec }.
 */
export function checkCooldown(key: string, cooldownMs: number): {
  allowed: boolean;
  retryAfterSec: number;
} {
  const now = Date.now();
  const last = buckets.get(key);
  if (last && now - last < cooldownMs) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((cooldownMs - (now - last)) / 1000),
    };
  }
  buckets.set(key, now);

  // Prevent unbounded memory growth
  if (buckets.size > 5000) {
    for (const [k, ts] of buckets.entries()) {
      if (now - ts > 120_000) buckets.delete(k);
    }
  }

  return { allowed: true, retryAfterSec: 0 };
}
