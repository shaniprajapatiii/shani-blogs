/**
 * High-performance sliding-window in-memory rate limiter for Next.js Route Handlers.
 * In a distributed multi-server production deployment, swap the storage adapter with Redis.
 */

interface RateLimitRecord {
  timestamps: number[];
}

const rateLimitStore = new Map<string, RateLimitRecord>();

// Cleanup stale records periodically every 5 minutes to prevent memory leak
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [key, record] of rateLimitStore.entries()) {
      record.timestamps = record.timestamps.filter((t) => now - t < 300000);
      if (record.timestamps.length === 0) {
        rateLimitStore.delete(key);
      }
    }
  }, 300000);
}

export interface RateLimitOptions {
  limit: number;       // Max allowed requests
  windowMs: number;    // Time window in milliseconds
}

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  resetMs: number;
}

export function rateLimit(
  identifier: string,
  options: RateLimitOptions = { limit: 10, windowMs: 60000 }
): RateLimitResult {
  const now = Date.now();
  const windowStart = now - options.windowMs;

  const record = rateLimitStore.get(identifier) || { timestamps: [] };
  // Remove expired timestamps outside current window
  const validTimestamps = record.timestamps.filter((t) => t > windowStart);

  if (validTimestamps.length >= options.limit) {
    const oldestTimestamp = validTimestamps[0];
    const resetMs = Math.max(0, oldestTimestamp + options.windowMs - now);

    return {
      success: false,
      limit: options.limit,
      remaining: 0,
      resetMs,
    };
  }

  validTimestamps.push(now);
  rateLimitStore.set(identifier, { timestamps: validTimestamps });

  return {
    success: true,
    limit: options.limit,
    remaining: options.limit - validTimestamps.length,
    resetMs: options.windowMs,
  };
}

/**
 * Extracts a client IP or identifying header from a Next.js Request
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    return realIp.trim();
  }
  return "127.0.0.1";
}
