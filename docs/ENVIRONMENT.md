# Environment and secret management

**Status:** Proposed configuration contract; values are not provisioned.

## 1. Browser-safe configuration

Only public values may use the Vite `VITE_` prefix. Example names (no values supplied):

```dotenv
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_APP_ENV=development
```

A publishable/anonymous key is not a secret; its safety depends on correct database grants and RLS. Never place service-role keys, database passwords or device credentials in `VITE_*`.

## 2. Server-side secrets (never commit)

Illustrative server function secret names:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` (only if function needs privileged access; prefer scoped DB/RPC where possible)
- `APP_ORIGIN` (exact HTTPS frontend origin for browser-facing Edge Functions)
- `RFID_HMAC_SECRET` (at least 32 random bytes; stable institution-scoped HMAC key for RFID UID fingerprints; changing it requires re-fingerprinting existing credentials)
- `MAIL_PROVIDER_API_KEY` (if email integration is selected)

Supabase injects `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` into deployed Edge Functions. The service-role key must never be exposed to browser code. Per-device credentials are random 256-bit tokens; only SHA-256 hashes are stored in the database, and plaintext is shown once at provisioning/rotation. Keep separate function secrets per environment.

## 3. GitHub Actions secrets

The manual development migration workflow expects these repository Actions secrets (names only; never put their values in source or chat):
- `SUPABASE_ACCESS_TOKEN`
- `SUPABASE_DB_PASSWORD`

The migration workflow defaults to dry-run. Applying migrations requires a separate explicit workflow dispatch with `apply_migrations=true` after reviewing the preview.

## 4. Repository hygiene

- Commit `.env.example` only with blank values and explanatory comments.
- Ignore `.env`, `.env.*` except approved examples, local secrets, service-account files, exports and database dumps.
- Do not place real student data in fixtures or screenshots.
- If a secret is committed, revoke/rotate it immediately; deleting the line does not remove it from Git history.
- Enable GitHub secret scanning and push protection where available.

## 5. Local development

- Use synthetic fixture data.
- Use a local or dedicated development database.
- Document commands after package manifest and tooling are selected.
- Do not run migrations or scripts against production by default.
- Make environment selection explicit; fail closed if required configuration is missing.

## 6. Rotation and offboarding

Maintain a secret inventory and rotation procedure. Rotate on exposure, suspected compromise, staff/provider changes and scheduled policy. Revoke user sessions and device credentials independently. Verify old credentials fail after rotation.
