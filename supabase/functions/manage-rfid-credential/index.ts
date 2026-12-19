import { createClient } from "npm:@supabase/supabase-js@2";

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

const readLimitedBody = async (req: Request, maxBytes: number): Promise<string | null> => {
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
};

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function fingerprintUid(secret: string, institutionId: string, uid: string): Promise<string> {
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

Deno.serve(async (req: Request) => {
  const origin = Deno.env.get("APP_ORIGIN") ?? "";
  if (req.method === "OPTIONS") {
    if (!origin) return new Response(null, { status: 503 });
    return new Response("ok", { headers: { ...corsHeaders, "Access-Control-Allow-Origin": origin } });
  }
  if (req.method !== "POST") return respond(origin || "null", 405, { error: "Method not allowed" });
  if (!origin) return respond("null", 503, { error: "RFID service is not configured" });
  const requestOrigin = req.headers.get("Origin");
  if (!requestOrigin || requestOrigin !== origin) return respond(origin, 403, { error: "Origin not allowed" });

  const authorization = req.headers.get("Authorization") ?? "";
  if (!/^Bearer\s+[^\s]+$/i.test(authorization)) return respond(origin, 401, { error: "Authentication required" });

  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anon || !service) return respond(origin, 503, { error: "RFID service is not configured" });

  const caller = createClient(url, anon, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });

  const token = authorization.replace(/^Bearer\s+/i, "");
  const { data: { user }, error: userError } = await caller.auth.getUser(token);
  if (userError || !user) return respond(origin, 401, { error: "Invalid session" });

  const tokenParts = token.split(".");
  if (tokenParts.length !== 3) return respond(origin, 401, { error: "Invalid session claims" });
  let claims: { aal?: string };
  try {
    const payload = tokenParts[1].replace(/-/g, "+").replace(/_/g, "/");
    claims = JSON.parse(atob(payload + "=".repeat((4 - payload.length % 4) % 4)));
  } catch {
    return respond(origin, 401, { error: "Invalid session claims" });
  }
  if (claims.aal !== "aal2") return respond(origin, 403, { error: "Administrator MFA verification is required" });

  if (Number(req.headers.get("Content-Length") ?? "0") > 2048) return respond(origin, 413, { error: "Request body is too large" });
  let body: Record<string, unknown>;
  try {
    const raw = await readLimitedBody(req, 2048);
    if (raw === null) return respond(origin, 413, { error: "Request body is too large" });
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return respond(origin, 400, { error: "Invalid request body" });
    body = parsed as Record<string, unknown>;
  } catch {
    return respond(origin, 400, { error: "Invalid request body" });
  }

  const action = typeof body.action === "string" ? body.action : "";
  const institutionId = typeof body.institutionId === "string" ? body.institutionId : "";
  if (!uuidPattern.test(institutionId)) return respond(origin, 400, { error: "Valid institution is required" });
  const allowedKeys: Record<string, string[]> = {
    list: ["action", "institutionId", "studentId"],
    issue: ["action", "institutionId", "studentId", "uid"],
    revoke: ["action", "institutionId", "credentialId"],
  };
  if (!allowedKeys[action] || Object.keys(body).some(key => !allowedKeys[action].includes(key))) {
    return respond(origin, 400, { error: "Unsupported credential operation" });
  }

  const { data: membership, error: membershipError } = await admin.from("memberships")
    .select("role").eq("institution_id", institutionId).eq("user_id", user.id).eq("status", "active").maybeSingle();
  const { data: institution, error: institutionError } = await admin.from("institutions")
    .select("status").eq("id", institutionId).maybeSingle();
  if (membershipError || institutionError) return respond(origin, 503, { error: "Authorisation could not be verified" });
  if (!membership || !institution || institution.status !== "active" || !["owner", "admin"].includes(membership.role)) {
    return respond(origin, 403, { error: "Not authorised for this institution" });
  }

  const { data: withinLimit, error: limitError } = await admin.rpc("consume_rfid_credential_rate_limit", {
    _institution_id: institutionId,
    _actor_user_id: user.id,
    _limit: 20,
  });
  if (limitError) return respond(origin, 503, { error: "Credential operation limit could not be checked" });
  if (withinLimit !== true) return respond(origin, 429, { error: "Credential operation limit reached. Try again later." });

  if (action === "list") {
    const studentId = typeof body.studentId === "string" ? body.studentId : "";
    if (!uuidPattern.test(studentId)) return respond(origin, 400, { error: "Valid student is required" });
    const { data: student, error: studentError } = await admin.from("students")
      .select("id").eq("institution_id", institutionId).eq("id", studentId).maybeSingle();
    if (studentError) return respond(origin, 503, { error: "Student could not be verified" });
    if (!student) return respond(origin, 404, { error: "Student not found" });
    const { data: credentials, error: listError } = await admin.from("rfid_credentials")
      .select("id,status,issued_at,revoked_at").eq("institution_id", institutionId)
      .eq("student_id", studentId).order("issued_at", { ascending: false });
    if (listError) return respond(origin, 503, { error: "Credentials could not be loaded" });
    return respond(origin, 200, { credentials: credentials ?? [] });
  }

  if (action === "issue") {
    const studentId = typeof body.studentId === "string" ? body.studentId : "";
    const rawUid = typeof body.uid === "string" ? body.uid.trim() : "";
    if (!uuidPattern.test(studentId)) return respond(origin, 400, { error: "Valid student is required" });
    if (!rawUid || !/^[0-9a-fA-F:\s-]+$/.test(rawUid)) return respond(origin, 400, { error: "Invalid RFID card identifier" });
    const uid = rawUid.replace(/[:\s-]/g, "").toUpperCase();
    if (![8, 14, 20].includes(uid.length)) return respond(origin, 400, { error: "RFID identifier must contain 4, 7 or 10 bytes" });
    const secret = Deno.env.get("RFID_HMAC_SECRET") ?? "";
    if (new TextEncoder().encode(secret).byteLength < 32) return respond(origin, 503, { error: "RFID fingerprint service is not configured" });
    const { data: student, error: studentError } = await admin.from("students")
      .select("id,status").eq("institution_id", institutionId).eq("id", studentId).maybeSingle();
    if (studentError) return respond(origin, 503, { error: "Student could not be verified" });
    if (!student || student.status !== "active") return respond(origin, 404, { error: "Active student not found" });
    let fingerprint: string;
    try {
      fingerprint = await fingerprintUid(secret, institutionId, uid);
    } catch {
      return respond(origin, 503, { error: "RFID fingerprint could not be generated" });
    }
    const { data: credential, error: insertError } = await admin.from("rfid_credentials").insert({
      institution_id: institutionId,
      student_id: studentId,
      uid_fingerprint: fingerprint,
      created_by: user.id,
    }).select("id").single();
    if (insertError?.code === "23505") return respond(origin, 409, { error: "This card or student already has an active credential. Revoke the previous card first." });
    if (insertError || !credential) return respond(origin, 503, { error: "Credential could not be issued" });
    return respond(origin, 201, { accepted: true, credentialId: credential.id });
  }

  const credentialId = typeof body.credentialId === "string" ? body.credentialId : "";
  if (!uuidPattern.test(credentialId)) return respond(origin, 400, { error: "Valid credential is required" });
  const { data: revoked, error: revokeError } = await admin.from("rfid_credentials")
    .update({ status: "revoked", revoked_at: new Date().toISOString() })
    .eq("institution_id", institutionId).eq("id", credentialId).eq("status", "active")
    .select("id").maybeSingle();
  if (revokeError) return respond(origin, 503, { error: "Credential could not be revoked" });
  if (!revoked) return respond(origin, 404, { error: "Active credential not found" });
  return respond(origin, 200, { accepted: true, credentialId: revoked.id, status: "revoked" });
});
