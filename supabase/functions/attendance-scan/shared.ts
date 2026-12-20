export function isFreshTimestamp(value: unknown, nowMs = Date.now(), maxSkewMs = 300_000): value is string {
  if (typeof value !== "string" || value.length > 40 || !/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d{1,3})?(?:Z|[+-]\\d{2}:\\d{2})$/.test(value)) return false;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) && Math.abs(nowMs - timestamp) <= maxSkewMs;
}

export function normalizeRequestId(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim().toLowerCase();
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(normalized)
    ? normalized
    : null;
}

export function normalizeFirmwareVersion(value: unknown): string | null {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string") return null;
  const version = value.trim();
  return version.length > 0 && version.length <= 40 && /^[A-Za-z0-9.+_-]+$/.test(version)
    ? version
    : null;
}
