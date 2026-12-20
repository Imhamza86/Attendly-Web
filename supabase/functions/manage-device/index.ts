import { createClient } from "npm:@supabase/supabase-js@2";
import { createDeviceToken, hashDeviceToken, isUuid, normalizeDeviceCode, normalizeDeviceLabel } from "./shared.ts";

const corsHeaders = {
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store",
  "Content-Type": "application/json",
  "Vary": "Origin",
};

const respond = (origin: string, status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Access-Control-Allow-Origin": origin },
  });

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

function aalFromToken(token: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const claims = JSON.parse(atob(payload + "=".repeat((4 - payload.length % 4) % 4))) as { aal?: unknown };
    return typeof claims.aal === "string" ? claims.aal : null;
  } catch {
    return null;
  }
}

Deno.serve(async (req: Request) => {
  const origin = Deno.env.get("APP_ORIGIN") ?? "";
  if (req.method === "OPTIONS") {
    if (!origin) return new Response(null, { status: 503 });
    return new Response("ok", { headers: { ...corsHeaders, "Access-Control-Allow-Origin": origin } });
  }
  if (req.method !== "POST") return respond(origin || "null", 405, { error: "Method not allowed" });
  if (!origin) return respond("null", 503, { error: "Device management is not configured" });
  if (req.headers.get("Origin") !== origin) return respond(origin, 403, { error: "Origin not allowed" });

  const authorization = req.headers.get("Authorization") ?? "";
  if (!/^Bearer\s+[^\s]+$/i.test(authorization)) return respond(origin, 401, { error: "Authentication required" });
  const token = authorization.replace(/^Bearer\s+/i, "");
  if (aalFromToken(token) !== "aal2") return respond(origin, 403, { error: "Administrator MFA verification is required" });

  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anon || !service) return respond(origin, 503, { error: "Device management is not configured" });

  const caller = createClient(url, anon, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: { user }, error: userError } = await caller.auth.getUser(token);
  if (userError || !user) return respond(origin, 401, { error: "Invalid session" });

  if (Number(req.headers.get("Content-Length") ?? "0") > 4096) return respond(origin, 413, { error: "Request body is too large" });
  let body: Record<string, unknown>;
  try {
    const raw = await readLimitedBody(req, 4096);
    if (raw === null) return respond(origin, 413, { error: "Request body is too large" });
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return respond(origin, 400, { error: "Invalid request body" });
    body = parsed as Record<string, unknown>;
  } catch {
    return respond(origin, 400, { error: "Invalid request body" });
  }

  const action = typeof body.action === "string" ? body.action : "";
  const institutionId = body.institutionId;
  if (!isUuid(institutionId)) return respond(origin, 400, { error: "Valid institution is required" });
  const allowedKeys: Record<string, string[]> = {
    provision: ["action", "institutionId", "deviceCode", "label", "classId"],
    rotate: ["action", "institutionId", "deviceId"],
    revoke: ["action", "institutionId", "deviceId", "reason"],
  };
  if (!allowedKeys[action] || Object.keys(body).some(key => !allowedKeys[action].includes(key))) {
    return respond(origin, 400, { error: "Unsupported device operation" });
  }

  const [{ data: membership, error: membershipError }, { data: institution, error: institutionError }] = await Promise.all([
    admin.from("memberships").select("role").eq("institution_id", institutionId).eq("user_id", user.id).eq("status", "active").maybeSingle(),
    admin.from("institutions").select("status").eq("id", institutionId).maybeSingle(),
  ]);
  if (membershipError || institutionError) return respond(origin, 503, { error: "Authorisation could not be verified" });
  if (!membership || !institution || institution.status !== "active" || !["owner", "admin"].includes(membership.role)) {
    return respond(origin, 403, { error: "Not authorised for this institution" });
  }

  const { data: withinLimit, error: limitError } = await admin.rpc("consume_device_admin_rate_limit", {
    _institution_id: institutionId,
    _actor_user_id: user.id,
    _limit: 10,
  });
  if (limitError) return respond(origin, 503, { error: "Device operation limit could not be checked" });
  if (withinLimit !== true) return respond(origin, 429, { error: "Device operation limit reached. Try again later." });

  if (action === "provision") {
    const deviceCode = normalizeDeviceCode(body.deviceCode);
    const label = normalizeDeviceLabel(body.label);
    const classId = body.classId === null || body.classId === undefined || body.classId === "" ? null : body.classId;
    if (!deviceCode || !label || (classId !== null && !isUuid(classId))) {
      return respond(origin, 400, { error: "Valid device code, label and optional class are required" });
    }
    const credential = createDeviceToken();
    const tokenHash = await hashDeviceToken(credential);
    const { data, error } = await admin.rpc("provision_device", {
      _institution_id: institutionId,
      _device_code: deviceCode,
      _label: label,
      _class_id: classId,
      _token_hash: tokenHash,
      _actor_user_id: user.id,
    });
    if (error) return respond(origin, 503, { error: "Device could not be provisioned" });
    const result = data as { status?: string; device_id?: string; credential_version?: number };
    if (result?.status !== "accepted") {
      return respond(origin, result?.status === "duplicate" ? 409 : result?.status === "class_unavailable" ? 400 : 403, {
        error: result?.status === "duplicate" ? "Device code or credential already exists" : "Device provisioning was rejected",
      });
    }
    return respond(origin, 201, {
      accepted: true,
      deviceId: result.device_id,
      credentialVersion: result.credential_version,
      credential,
      credentialNotice: "Copy this credential now. It is shown only once and cannot be recovered.",
    });
  }

  const deviceId = body.deviceId;
  if (!isUuid(deviceId)) return respond(origin, 400, { error: "Valid device is required" });
  if (action === "rotate") {
    const credential = createDeviceToken();
    const tokenHash = await hashDeviceToken(credential);
    const { data, error } = await admin.rpc("rotate_device_credential", {
      _institution_id: institutionId,
      _device_id: deviceId,
      _token_hash: tokenHash,
      _actor_user_id: user.id,
    });
    if (error) return respond(origin, 503, { error: "Device credential could not be rotated" });
    const result = data as { status?: string; credential_version?: number };
    if (result?.status !== "accepted") return respond(origin, result?.status === "not_found" ? 404 : result?.status === "duplicate" ? 409 : 403, { error: "Device credential rotation was rejected" });
    return respond(origin, 200, {
      accepted: true,
      deviceId,
      credentialVersion: result.credential_version,
      credential,
      credentialNotice: "Copy this new credential now. The previous credential has been revoked.",
    });
  }

  const reason = typeof body.reason === "string" ? body.reason.trim() : "";
  if (reason.length < 10 || reason.length > 300) return respond(origin, 400, { error: "A revocation reason of 10–300 characters is required" });
  const { data, error } = await admin.rpc("revoke_device", {
    _institution_id: institutionId,
    _device_id: deviceId,
    _reason: reason,
    _actor_user_id: user.id,
  });
  if (error) return respond(origin, 503, { error: "Device could not be revoked" });
  const result = data as { status?: string };
  if (result?.status !== "accepted") return respond(origin, result?.status === "not_found" ? 404 : 403, { error: "Device revocation was rejected" });
  return respond(origin, 200, { accepted: true, deviceId, status: "revoked" });
});
