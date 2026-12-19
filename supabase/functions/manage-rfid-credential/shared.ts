export function normalizeUid(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed || !/^[0-9a-fA-F:\s-]+$/.test(trimmed)) return null;
  const normalized = trimmed.replace(/[:\s-]/g, "").toUpperCase();
  return [8, 14, 20].includes(normalized.length) ? normalized : null;
}

export async function fingerprintUid(secret: string, institutionId: string, uid: string): Promise<string> {
  if (new TextEncoder().encode(secret).byteLength < 32) {
    throw new Error("RFID HMAC secret must contain at least 32 bytes");
  }
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signed = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(institutionId + ":" + uid),
  );
  return Array.from(new Uint8Array(signed), byte => byte.toString(16).padStart(2, "0")).join("");
}
