# Attendly deployment plan

**Status:** Not deployed. Hosting, domain and paid services require explicit owner approval.

## 1. Provider selection

A Supabase development project is already provisioned for schema validation. The development migration workflow is manual and dry-run-first; it is not yet connected to the hosted database. Production provider and hosting remain unselected. Before production selection compare:
- total monthly cost and free-tier limits;
- database and authentication region availability near the initial user base;
- backups, point-in-time recovery and restore procedures;
- MFA, audit logs, access controls and support;
- edge/function execution and device API latency;
- data processing terms and subprocessors;
- uptime, quotas, rate limits and exit/migration path.

Do not select based on a free tier alone if it cannot support required backups, availability or privacy controls.

## 2. Environment topology

Create independent development, staging and production environments. Each has its own:
- auth project/tenant configuration;
- database and migrations;
- storage buckets;
- function secrets and device credentials;
- frontend environment variables;
- monitoring and alerting.

No production student data in development. Staging uses synthetic or anonymised records.

## 3. Edge Function configuration

The invitation and RFID credential Edge Functions are not deployed yet. Before deploying them:
- Set `APP_ORIGIN` to the exact HTTPS frontend origin (scheme and hostname, no path).
- Set `RFID_HMAC_SECRET` to a cryptographically random secret with at least 32 bytes. Keep it only in Supabase Edge Function secrets; never commit or send it in chat. This same value must be used by RFID credential issuance and scan lookup. Do not rotate it without a planned re-fingerprinting migration, or existing card fingerprints will stop matching.
- Set `APP_ORIGIN` to the exact deployed frontend origin for browser-facing invite, RFID credential and device management functions. The device scan function uses its per-device bearer credential and does not rely on browser CORS.
- Supabase provides `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` to deployed functions. The service-role key must never be exposed to browser code.
- Deploy only after the corresponding database migrations are applied and reviewed.
- Verify invitation flow, MFA/AAL2 checks, RFID issue/list/revoke, device provision/rotate/revoke, one-time credential handling, scan authentication, timestamp freshness, idempotency, rate limits, audit attribution and CORS from the deployed frontend origin.

Deployment commands (after migrations and function secrets are ready):

```bash
supabase functions deploy invite-member --project-ref naueetpouqmhchyepxix
supabase functions deploy manage-rfid-credential --project-ref naueetpouqmhchyepxix
supabase functions deploy manage-device --project-ref naueetpouqmhchyepxix
supabase functions deploy attendance-scan --project-ref naueetpouqmhchyepxix
```

`attendance-scan` has platform JWT verification disabled by design because it validates its own per-device bearer credential and hashed credential record. Do not expose or reuse a human JWT as a device credential.

## 4. Release flow

1. Merge reviewed PR with CI passing.
2. Apply migrations to staging.
3. Run RLS, API, attendance, device and E2E tests.
4. Build and deploy frontend to staging.
5. Verify auth, permissions, exports, realtime status and device scan.
6. Confirm backup and rollback readiness.
7. Obtain owner approval.
8. Apply production migration and deploy server functions.
9. Deploy frontend.
10. Run smoke tests and monitor.
11. Record release commit, migration version and test evidence.

## 5. Domain and transport security

- Enforce HTTPS and valid TLS.
- Configure HSTS only after HTTPS is stable and subdomain policy is understood.
- Set CSP, frame-ancestors, Referrer-Policy, Permissions-Policy and MIME-sniffing protections.
- Configure allowed origins narrowly; CORS is not authentication.
- Disable directory listing and prevent accidental public access to storage/export objects.
- Do not expose source maps publicly unless intentionally secured/needed; source maps are not a security boundary.

## 6. Rollback

- Frontend rollback: redeploy last known-good immutable build.
- Function rollback: deploy previous compatible version.
- Database rollback: use tested backward-compatible migration or restore/recovery plan; never assume code rollback reverses schema/data changes.
- If attendance integrity is in question, pause device ingestion safely and preserve idempotency/audit evidence.

## 7. Approval boundary

The existing Supabase development project is the only selected hosted backend environment. Its migration requires the GitHub repository Actions secrets `SUPABASE_ACCESS_TOKEN` and `SUPABASE_DB_PASSWORD`, followed by a dry-run review and a separate explicit `apply_migrations=true` workflow run. Edge Function deployment also requires `SUPABASE_ACCESS_TOKEN` and the Supabase Function secrets `APP_ORIGIN` and `RFID_HMAC_SECRET`. No secret value should be pasted into chat. No production hosting account, domain, recurring payment or production service is to be created or activated without the project owner's explicit approval.
