import { isFreshTimestamp, normalizeFirmwareVersion, normalizeRequestId } from "./shared.ts";

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

Deno.test("accepts only fresh device timestamps", () => {
  const now = Date.parse("2026-12-20T12:00:00.000Z");
  assert(isFreshTimestamp("2026-12-20T12:00:00.000Z", now), "current timestamp should pass");
  assert(isFreshTimestamp("2026-12-20T11:56:00.000Z", now), "timestamp inside five-minute window should pass");
  assert(!isFreshTimestamp("2026-12-20T11:54:59.000Z", now), "stale timestamp should fail");
  assert(!isFreshTimestamp("2026-12-20T12:05:01.000Z", now), "future timestamp outside window should fail");
  assert(!isFreshTimestamp("not-a-date", now), "malformed timestamp should fail");
});

Deno.test("normalizes request IDs and rejects malformed values", () => {
  assert(normalizeRequestId("81000000-0000-4000-8000-000000000001") === "81000000-0000-4000-8000-000000000001", "valid UUID should pass");
  assert(normalizeRequestId("81000000-0000-4000-8000-000000000001".toUpperCase()) === "81000000-0000-4000-8000-000000000001", "request IDs should normalize to lowercase");
  assert(normalizeRequestId("not-a-uuid") === null, "invalid request ID should fail");
});

Deno.test("validates firmware version strings", () => {
  assert(normalizeFirmwareVersion("1.0.0") === "1.0.0", "semantic version should pass");
  assert(normalizeFirmwareVersion("v1.0.0-beta_1") === "v1.0.0-beta_1", "pre-release version should pass");
  assert(normalizeFirmwareVersion("bad version") === null, "spaces should fail");
  assert(normalizeFirmwareVersion("x".repeat(41)) === null, "oversized version should fail");
  assert(normalizeFirmwareVersion(null) === null, "null version should be allowed as absent");
});
