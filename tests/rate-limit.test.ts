import { beforeEach, describe, expect, it } from "vitest";
import {
  checkAndRecordDuplicate,
  checkRateLimit,
  createSubmissionFingerprint,
  resetRateLimitState,
} from "@/lib/security/rate-limit";

describe("rate-limit and duplicate protection", () => {
  beforeEach(() => {
    resetRateLimitState();
  });

  it("allows up to 5 requests per minute and blocks the 6th", () => {
    const ip = "203.0.113.42";
    const now = 1_000_000;

    for (let i = 0; i < 5; i++) {
      expect(checkRateLimit(ip, now + i * 100).allowed).toBe(true);
    }

    const blocked = checkRateLimit(ip, now + 1000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    // After 61 seconds, requests are allowed again
    expect(checkRateLimit(ip, now + 61_000).allowed).toBe(true);
  });

  it("detects duplicate submissions within 60 seconds", () => {
    const fp = createSubmissionFingerprint("Clara", "Claus", ["Toy Train"]);
    const fpSameNormalized = createSubmissionFingerprint("  clara ", "CLAUS", [
      " toy train ",
    ]);
    expect(fp).toBe(fpSameNormalized);

    const now = 2_000_000;
    expect(checkAndRecordDuplicate(fp, now)).toBe(false);
    expect(checkAndRecordDuplicate(fpSameNormalized, now + 5000)).toBe(true);
    expect(checkAndRecordDuplicate(fp, now + 61_000)).toBe(false);
  });
});
