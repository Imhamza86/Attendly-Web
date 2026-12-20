import { createDeviceToken, hashDeviceToken, isUuid, normalizeDeviceCode, normalizeDeviceLabel } from "./shared.ts";

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

Deno.test("normalizes device codes and labels", () => {
  assert(normalizeDeviceCode(" node-01 ") === "NODE-01", "device code should be trimmed and uppercased");
  assert(normalizeDeviceCode("A_01") === "A_01", "underscore should be supported");
  assert(normalizeDeviceCode("a") === null, "short device code should be rejected");
  assert(normalizeDeviceCode("NODE 01") === null, "spaces should be rejected in device code");
  assert(normalizeDeviceLabel(" Main Gate Reader ") === "Main Gate Reader", "label should be trimmed");
  assert(normalizeDeviceLabel(" ") === null, "empty label should be rejected");
});

Deno.test("validates UUID inputs", () => {
  assert(isUuid("81000000-0000-4000-8000-000000000001"), "valid UUID should be accepted");
  assert(!isUuid("not-a-uuid"), "invalid UUID should be rejected");
});

Deno.test("generates unique high-entropy URL-safe device tokens", () => {
  const first = createDeviceToken();
  const second = createDeviceToken();
  assert(first.length >= 40 && first.length <= 50, "token should be 256-bit base64url");
  assert(/^[A-Za-z0-9_-]+$/.test(first), "token should be URL-safe");
  assert(first !== second, "separate tokens should be unique");
});

Deno.test("hashes device tokens to stable SHA-256 digests", async () => {
  const token = createDeviceToken();
  const first = await hashDeviceToken(token);
  assert(first === await hashDeviceToken(token), "same token must hash consistently");
  assert(/^[0-9a-f]{64}$/.test(first), "stored hash must be 64 lowercase hex characters");
  assert(first !== await hashDeviceToken(createDeviceToken()), "different tokens must hash differently");
});
