/**
 * Best-effort sliding-window limiter, per server instance.
 *
 * On Vercel each serverless instance keeps its own memory, so this blunts
 * accidental floods but is not a hard guarantee. For strict limits, swap the
 * body of `checkRateLimit` for Upstash Ratelimit or Vercel KV.
 */
const hits = new Map<string, number[]>();
const WINDOW_MS = 60_000;

export function checkRateLimit(key: string, limit: number): { ok: boolean; retryAfter: number } {
  if (limit <= 0) return { ok: true, retryAfter: 0 };
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);

  if (recent.length >= limit) {
    hits.set(key, recent);
    return { ok: false, retryAfter: Math.ceil((WINDOW_MS - (now - recent[0])) / 1000) };
  }

  recent.push(now);
  hits.set(key, recent);

  if (hits.size > 5_000) {
    for (const [k, v] of hits) {
      if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
    }
  }
  return { ok: true, retryAfter: 0 };
}

export function clientKey(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return fwd?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "anonymous";
}
