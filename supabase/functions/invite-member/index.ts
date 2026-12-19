import { createClient } from "npm:@supabase/supabase-js@2";

const origin = Deno.env.get("APP_ORIGIN") ?? "http://localhost:5173";
const cors = {
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};
const respond = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" } });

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

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return respond(405, { error: "Method not allowed" });
  const requestOrigin = req.headers.get("Origin");
  if (requestOrigin && requestOrigin !== origin) return respond(403, { error: "Origin not allowed" });

  const authorization = req.headers.get("Authorization") ?? "";
  if (!/^Bearer\s+[^\s]+$/i.test(authorization)) return respond(401, { error: "Authentication required" });

  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anon || !service) return respond(503, { error: "Invitation service is not configured" });

  const caller = createClient(url, anon, { global: { headers: { Authorization: authorization } }, auth: { persistSession: false, autoRefreshToken: false } });
  const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });

  // Verify the JWT with Supabase Auth before trusting its MFA claim.
  const token = authorization.replace(/^Bearer\s+/i, "");
  const { data: { user }, error: userError } = await caller.auth.getUser(token);
  if (userError || !user) return respond(401, { error: "Invalid session" });
  const jwtParts = token.split(".");
  if (jwtParts.length !== 3) return respond(401, { error: "Invalid session claims" });
  let claims: { aal?: string };
  try {
    const payload = jwtParts[1].replace(/-/g, "+").replace(/_/g, "/");
    claims = JSON.parse(atob(payload + "=".repeat((4 - payload.length % 4) % 4)));
  } catch {
    return respond(401, { error: "Invalid session claims" });
  }
  if (claims.aal !== "aal2") return respond(403, { error: "Administrator MFA verification is required" });

  if (Number(req.headers.get("Content-Length") ?? "0") > 4096) return respond(413, { error: "Request body is too large" });
  let parsedBody: unknown;
  try {
    const rawBody = await readLimitedBody(req, 4096);
    if (rawBody === null) return respond(413, { error: "Request body is too large" });
    parsedBody = JSON.parse(rawBody);
  } catch {
    return respond(400, { error: "Invalid request body" });
  }
  if (!parsedBody || typeof parsedBody !== "object" || Array.isArray(parsedBody)) {
    return respond(400, { error: "Invalid request body" });
  }
  const body = parsedBody as { institutionId?: unknown; email?: unknown; role?: unknown };

  const institutionId = typeof body.institutionId === "string" ? body.institutionId : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const role = typeof body.role === "string" ? body.role : "";
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuidPattern.test(institutionId) || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return respond(400, { error: "Valid institution and email are required" });
  }
  if (!["admin", "faculty", "operator", "auditor"].includes(role)) return respond(400, { error: "Role is not assignable" });

  const { data: membership, error: membershipError } = await admin.from("memberships").select("role")
    .eq("institution_id", institutionId).eq("user_id", user.id).eq("status", "active").maybeSingle();
  const { data: institution, error: institutionError } = await admin.from("institutions").select("status")
    .eq("id", institutionId).maybeSingle();
  if (membershipError || institutionError) return respond(503, { error: "Authorisation could not be verified" });
  if (!membership || !institution || institution.status !== "active" || !["owner", "admin"].includes(membership.role)) {
    return respond(403, { error: "Not authorised for this institution" });
  }
  if (membership.role === "admin" && role === "admin") return respond(403, { error: "Only an owner can invite an administrator" });

  // Atomic database-backed limit; count-then-act checks can be bypassed by concurrent requests.
  const { data: withinLimit, error: limitError } = await admin.rpc("consume_invitation_rate_limit", {
    _institution_id: institutionId, _actor_user_id: user.id, _limit: 10,
  });
  if (limitError) return respond(503, { error: "Invitation rate limit could not be checked" });
  if (withinLimit !== true) return respond(429, { error: "Invitation limit reached. Try again later." });

  const { data: invitation, error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, { redirectTo: origin });
  if (inviteError || !invitation.user) return respond(409, { error: "Invitation could not be created; the address may already have an account or invitation." });

  const { error: insertError } = await admin.from("memberships").insert({
    institution_id: institutionId, user_id: invitation.user.id, role, status: "invited", created_by: user.id,
  });
  if (insertError) {
    await admin.auth.admin.deleteUser(invitation.user.id);
    return respond(500, { error: "Invitation could not be completed." });
  }

  const { error: auditError } = await admin.from("audit_events").insert({
    institution_id: institutionId, actor_user_id: user.id, action: "membership.invite",
    resource_type: "membership", outcome: "success", metadata: { role },
  });
  if (auditError) {
    await admin.from("memberships").delete().eq("institution_id", institutionId).eq("user_id", invitation.user.id);
    await admin.auth.admin.deleteUser(invitation.user.id);
    return respond(500, { error: "Invitation audit could not be recorded." });
  }
  return respond(202, { accepted: true, message: "Invitation sent. Institution access activates after email verification." });
});
