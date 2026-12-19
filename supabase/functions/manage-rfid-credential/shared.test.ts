import { assertEquals, assertMatch, assertNotEquals, assertRejects } from "jsr:@std/assert";
import { fingerprintUid, normalizeUid } from "./shared.ts";

Deno.test("normalizes supported RFID UID formats", () => {
  assertEquals(normalizeUid("a1:b2:c3:d4"), "A1B2C3D4");
  assertEquals(normalizeUid("A1-B2-C3-D4"), "A1B2C3D4");
  assertEquals(normalizeUid("A1B2C3D4E5F6A7"), "A1B2C3D4E5F6A7");
  assertEquals(normalizeUid("A1B2C3D4E5F6A7B8C9D0"), "A1B2C3D4E5F6A7B8C9D0");
});

Deno.test("rejects malformed and unsupported UID values", () => {
  assertEquals(normalizeUid(""), null);
  assertEquals(normalizeUid("A1B2C3"), null);
  assertEquals(normalizeUid("A1B2C3D4E5"), null);
  assertEquals(normalizeUid("A1B2C3D4<script>"), null);
  assertEquals(normalizeUid(12345678), null);
});

Deno.test("HMAC fingerprints are stable, tenant-scoped and non-reversible output", async () => {
  const secret = "test-only-secret-with-at-least-32-bytes";
  const uid = "A1B2C3D4";
  const institution = "61000000-0000-4000-8000-000000000001";
  const first = await fingerprintUid(secret, institution, uid);
  assertEquals(first, await fingerprintUid(secret, institution, uid));
  assertMatch(first, /^[0-9a-f]{64}$/);
  assertNotEquals(first, await fingerprintUid(secret, "62000000-0000-4000-8000-000000000002", uid));
  assertNotEquals(first, await fingerprintUid(secret, institution, "A1B2C3D5"));
});

Deno.test("rejects weak HMAC secrets", async () => {
  await assertRejects(() => fingerprintUid("too-short", "institution", "A1B2C3D4"));
});
