interface RateEntry {
  count: number;
  resetAt: number;
}

declare global {
  // eslint-disable-next-line no-var
  var __febiLoginRateMap: Map<string, RateEntry> | undefined;
}

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 menit

function getRateMap(): Map<string, RateEntry> {
  if (!globalThis.__febiLoginRateMap) {
    globalThis.__febiLoginRateMap = new Map<string, RateEntry>();
  }
  return globalThis.__febiLoginRateMap;
}

export function checkLoginRateLimit(ip: string): {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
} {
  const map = getRateMap();
  const now = Date.now();
  const entry = map.get(ip);

  if (!entry || now > entry.resetAt) {
    return { allowed: true, remaining: MAX_ATTEMPTS, retryAfterSec: 0 };
  }

  if (entry.count >= MAX_ATTEMPTS) {
    const retryAfterSec = Math.ceil((entry.resetAt - now) / 1000);
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  return {
    allowed: true,
    remaining: Math.max(0, MAX_ATTEMPTS - entry.count),
    retryAfterSec: 0,
  };
}

export function recordFailedLoginIp(ip: string): void {
  const map = getRateMap();
  const now = Date.now();
  const entry = map.get(ip);

  if (!entry || now > entry.resetAt) {
    map.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }

  entry.count += 1;
  map.set(ip, entry);
}

export function clearLoginRateLimit(ip: string): void {
  getRateMap().delete(ip);
}
