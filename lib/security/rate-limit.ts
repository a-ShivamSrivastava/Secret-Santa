interface RateLimitEntry {
  timestamps: number[];
}

const RATE_LIMIT_WINDOW_MS = 60_000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 5;
const DUPLICATE_WINDOW_MS = 60_000; // 1 minute

const ipRequests = new Map<string, RateLimitEntry>();
const recentSubmissions = new Map<string, number>();

function pruneOldEntries(now: number) {
  if (ipRequests.size > 1000) {
    for (const [key, entry] of ipRequests.entries()) {
      const valid = entry.timestamps.filter(
        (ts) => now - ts < RATE_LIMIT_WINDOW_MS
      );
      if (valid.length === 0) {
        ipRequests.delete(key);
      } else {
        entry.timestamps = valid;
      }
    }
  }

  if (recentSubmissions.size > 1000) {
    for (const [key, ts] of recentSubmissions.entries()) {
      if (now - ts >= DUPLICATE_WINDOW_MS) {
        recentSubmissions.delete(key);
      }
    }
  }
}

export function checkRateLimit(
  ip: string,
  now: number = Date.now()
): { allowed: boolean; retryAfterSeconds?: number } {
  pruneOldEntries(now);

  const entry = ipRequests.get(ip) ?? { timestamps: [] };
  const recent = entry.timestamps.filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );

  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldest = recent[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000)
    );
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  ipRequests.set(ip, { timestamps: recent });
  return { allowed: true };
}

export function createSubmissionFingerprint(
  firstName: string,
  lastName: string,
  items: string[]
): string {
  const normalized = [
    firstName.trim().toLowerCase(),
    lastName.trim().toLowerCase(),
    ...items.map((item) => item.trim().toLowerCase()),
  ].join("|");
  return normalized;
}

export function checkAndRecordDuplicate(
  fingerprint: string,
  now: number = Date.now()
): boolean {
  const previous = recentSubmissions.get(fingerprint);
  if (previous !== undefined && now - previous < DUPLICATE_WINDOW_MS) {
    return true; // Duplicate detected
  }

  recentSubmissions.set(fingerprint, now);
  return false;
}

export function resetRateLimitState() {
  ipRequests.clear();
  recentSubmissions.clear();
}
