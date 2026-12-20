import { createClient } from "npm:@supabase/supabase-js@2";
import { fingerprintUid, normalizeUid } from "../manage-rfid-credential/shared.ts";
import { hashDeviceToken } from "../manage-device/shared.ts";
import { isFreshTimestamp, normalizeFirmwareVersion, normalizeRequestId } from "./shared.ts";

const headers = {
  "Cache-Control": "no-store",
  "Content-Type": "application/json",
  "X-Content-Type-Options": "nosniff",
};

const respond = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers });

async function readLimitedBody(req: Request, maxBytes: number): Promise<string | null> {
  if (!req.body) return null;
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return respond(405, { ok: false, code: "METHOD_NOT_ALLOWED", message: "Use POST for device scans." });
  if (!(req.headers.get("Content-Type") ?? "").toLowerCase().includes("application/json")) {
    return respond(415, { ok: false, code: "UNSUPPORTED_MEDIA_TYPE", message: "A JSON request body is required." });
  }

  const authorization = req.headers.get("Authorization") ?? "";
  if (!/^Bearer\s+[A-Za-z0-9_-]{40,50}$/i.test(authorization)) {
    return respond(401, { ok: false, code: "AUTH_FAILED", message: "Device authentication failed." });
  }
  const token = authorization.replace(/^Bearer\s+/i, "");
  const url = Deno.env.get("SUPABASE_URL");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const hmacSecret = Deno.env.get("RFID_HMAC_SECRET") ?? "";
  if (!url || !service || new TextEncoder().encode(hmacSecret).byteLength < 32) {
    return respond(503, { ok: false, code: "SERVER_ERROR", message: "Device scan service is not configured." });
  }
  const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });

  let tokenHash: string;
  try {
    tokenHash = await hashDeviceToken(token);
  } catch {
    return respond(401, { ok: false, code: "AUTH_FAILED", message: "Device authentication failed." });
  }
  const { data: credential, error: credentialError } = await admin.from("device_credentials")
    .select("id,device_id,institution_id")
    .eq("token_hash", tokenHash)
    .eq("status", "active")
    .maybeSingle();
  if (credentialError) return respond(503, { ok: false, code: "SERVER_ERROR", message: "Device authentication could not be checked." });
  if (!credential) return respond(401, { ok: false, code: "AUTH_FAILED", message: "Device credential is invalid or revoked." });

  const { data: device, error: deviceError } = await admin.from("devices")
    .select("id,status")
    .eq("id", credential.device_id)
    .eq("institution_id", credential.institution_id)
    .maybeSingle();
  if (deviceError) return respond(503, { ok: false, code: "SERVER_ERROR", message: "Device status could not be checked." });
  if (!device || device.status !== "active") return respond(403, { ok: false, code: "DEVICE_NOT_REGISTERED", message: "This reader is inactive or revoked." });

  if (Number(req.headers.get("Content-Length") ?? "0") > 2048) {
    return respond(413, { ok: false, code: "INVALID_REQUEST", message: "Request body is too large." });
  }
  let body: Record<string, unknown>;
  try {
    const raw = await readLimitedBody(req, 2048);
    if (raw === null) return respond(413, { ok: false, code: "INVALID_REQUEST", message: "Request body is too large." });
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return respond(400, { ok: false, code: "INVALID_REQUEST", message: "Request body is invalid." });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return respond(400, { ok: false, code: "INVALID_REQUEST", message: "Request body is invalid." });
  }

  const allowedKeys = ["deviceId", "requestId", "rfidUid", "sentAt", "firmwareVersion"];
  if (Object.keys(body).some(key => !allowedKeys.includes(key))) {
    return respond(400, { ok: false, code: "INVALID_REQUEST", message: "Request contains unsupported fields." });
  }
  const requestId = normalizeRequestId(body.requestId);
  if (body.deviceId !== credential.device_id || !requestId || typeof body.rfidUid !== "string" || body.rfidUid.length > 40 ||
      !isFreshTimestamp(body.sentAt)) {
    return respond(400, { ok: false, code: "INVALID_REQUEST", message: "Device ID, request ID, card UID or timestamp is invalid." });
  }
  const firmwareVersion = normalizeFirmwareVersion(body.firmwareVersion);
  if (body.firmwareVersion !== undefined && body.firmwareVersion !== null && firmwareVersion === null) {
    return respond(400, { ok: false, code: "INVALID_REQUEST", message: "Firmware version is invalid." });
  }

  const { data: withinLimit, error: limitError } = await admin.rpc("consume_device_scan_rate_limit", {
    _device_id: credential.device_id,
    _limit: 60,
  });
  if (limitError) return respond(503, { ok: false, code: "SERVER_ERROR", message: "Device rate limit could not be checked." });
  if (withinLimit !== true) return respond(429, { ok: false, code: "RATE_LIMITED", message: "Reader scan limit reached. Retry after a short delay." });

  const normalizedUid = normalizeUid(body.rfidUid);
  if (!normalizedUid) return respond(400, { ok: false, code: "INVALID_REQUEST", message: "Card UID format is not supported." });
  let fingerprint: string;
  try {
    fingerprint = await fingerprintUid(hmacSecret, credential.institution_id, normalizedUid);
  } catch {
    return respond(503, { ok: false, code: "SERVER_ERROR", message: "Card lookup is unavailable." });
  }

  const { data: card, error: cardError } = await admin.from("rfid_credentials")
    .select("id,student_id,status")
    .eq("institution_id", credential.institution_id)
    .eq("uid_fingerprint", fingerprint)
    .order("issued_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (cardError) return respond(503, { ok: false, code: "SERVER_ERROR", message: "Card lookup is unavailable." });

  const { data: result, error: scanError } = await admin.rpc("record_device_scan", {
    _institution_id: credential.institution_id,
    _device_id: credential.device_id,
    _request_id: requestId,
    _credential_id: card?.id ?? null,
    _student_id: card?.student_id ?? null,
    _occurred_at: body.sentAt,
    _firmware_version: firmwareVersion,
  });
  if (scanError) return respond(503, { ok: false, code: "SERVER_ERROR", message: "Attendance could not be recorded. Retry with the same request ID." });

  const response = result as {
    status?: string;
    event_type?: "IN" | "OUT";
    event_id?: string | null;
    session_id?: string | null;
    attendance_date?: string | null;
    server_timestamp?: string | null;
  };
  const status = response?.status ?? "server_error";
  const common = {
    requestId,
    serverTimestamp: response?.server_timestamp ?? new Date().toISOString(),
  };
  if (status === "accepted" && response.event_type) {
    return respond(200, {
      ok: true,
      code: response.event_type === "IN" ? "RECORDED_IN" : "RECORDED_OUT",
      ...common,
      eventId: response.event_id,
      sessionId: response.session_id,
      eventType: response.event_type,
      attendanceDate: response.attendance_date,
    });
  }

  const errors: Record<string, { status: number; code: string; message: string }> = {
    unknown_card: { status: 404, code: "UNKNOWN_CARD", message: "Card is not registered." },
    inactive_card: { status: 403, code: "INACTIVE_CARD", message: "Card or student is inactive." },
    class_unavailable: { status: 409, code: "CLASS_UNAVAILABLE", message: "Student is not assigned to an active class." },
    class_mismatch: { status: 409, code: "CLASS_MISMATCH", message: "This reader is assigned to a different class." },
    daily_limit_reached: { status: 409, code: "DAILY_LIMIT_REACHED", message: "Attendance is already complete for today." },
    invalid_time: { status: 400, code: "REQUEST_EXPIRED", message: "Scan timestamp is outside the allowed window." },
    device_unavailable: { status: 403, code: "DEVICE_NOT_REGISTERED", message: "This reader is inactive or revoked." },
    institution_unavailable: { status: 403, code: "DEVICE_NOT_REGISTERED", message: "This institution is inactive." },
    invalid_request: { status: 400, code: "INVALID_REQUEST", message: "Scan request is invalid." },
  };
  const failure = errors[status] ?? { status: 503, code: "SERVER_ERROR", message: "Attendance could not be recorded." };
  return respond(failure.status, { ok: false, code: failure.code, message: failure.message, ...common });
});
