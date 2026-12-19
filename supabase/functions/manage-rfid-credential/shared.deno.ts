import { fingerprintUid, normalizeUid } from "./shared.ts";

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

Deno.test("normalizes supported RFID UID formats", () => {
  assert(normalizeUid("a1:b2:c3:d4") === "A1B2C3D4", "colon-separated UID should normalize");
  assert(normalizeUid("A1-B2-C3-D4") === "A1B2C3D4", "dash-separated UID should normalize");
  assert(normalizeUid("A1B2C3D4E5F6A7") === "A1B2C3D4E5F6A7", "7-byte UID should be accepted");
  assert(normalizeUid("A1B2C3D4E5F6A7B8C9D0") === "A1B2C3D4E5F6A7B8C9D0", "10-byte UID should be accepted");
});

Deno.test("rejects malformed and unsupported UID values", () => {
  assert(normalizeUid("") === null, "empty UID should be rejected");
  assert(normalizeUid("A1B2C3") === null, "short UID should be rejected");
  assert(normalizeUid("A1B2C3D4E5") === null, "unsupported UID length should be rejected");
  assert(normalizeUid("A1B2C3D4<script>") === null, "non-hex characters should be rejected");
  assert(normalizeUid(12345678) === null, "non-string UID should be rejected");
});

Deno.test("HMAC fingerprints are stable, tenant-scoped and fixed-length", async () => {
  const secret = "test-only-secret-with-at-least-32-bytes";
  const uid = "A1B2C3D4";
  const institution = "61000000-0000-4000-8000-000000000001";
  const first = await fingerprintUid(secret, institution, uid);
  assert(first === await fingerprintUid(secret, institution, uid), "same input must produce same fingerprint");
  assert(/^[0-9a-f]{64}$/.test(first), "fingerprint must be 64 lowercase hex characters");
  assert(first !== await fingerprintUid(secret, "62000000-0000-4000-8000-000000000002", uid), "fingerprint must be tenant-scoped");
  assert(first !== await fingerprintUid(secret, institution, "A1B2C3D5"), "different UIDs must produce different fingerprints");
});

Deno.test("rejects weak HMAC secrets", async () => {
  let rejected = false;
  try {
    await fingerprintUid("too-short", "institution", "A1B2C3D4");
  } catch {
    rejected = true;
  }
  assert(rejected, "weak HMAC secret must be rejected");
});
