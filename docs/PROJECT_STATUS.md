# Attendly-Web project status

**Last reviewed:** 21 December 2026  
**Current delivery position:** Phase 2 owner-bootstrap UI, Phase 3 operator lookup, and Phase 6 Team/Settings/Audit workspaces are merged. Phases 4–5 web capabilities and the first Phase 6 reports/branding/motion batch are merged. Thirteen hosted Supabase migrations and four Edge Functions are deployed. Vercel production is READY with SSO protection limited to preview deployments. Auth URL/template configuration, owner app-metadata authorization, first institution creation and live end-to-end acceptance remain release blockers.

## 1. Current release snapshot

| Area | Verified state | Remaining work |
|---|---|---|
| GitHub main CI | Run [#115](https://github.com/Imhamza86/Attendly-Web/actions/runs/50668804458) passed all 3 jobs | Continue green checks for every new PR |
| Vercel | Latest production deployment READY at [attendly-web-imhamza86.vercel.app](https://attendly-web-imhamza86.vercel.app); root, /lookup, /reports, /attendance and /devices return HTTP 200 through Vercel verification | Clean-browser reviewer access still needs confirmation; SSO is configured for previews only |
| Supabase project | ACTIVE_HEALTHY | Verify live user journeys |
| Hosted migrations | 13 migration records applied; equivalent service-role grants are now tracked in GitHub migrations | Keep hosted migration history and repository migration files aligned on future changes |
| Public database | 18 tables observed; all 18 have RLS enabled | Run hosted role/tenant negative tests |
| Edge Functions | 4 ACTIVE: `invite-member`, `manage-rfid-credential`, `manage-device`, `attendance-scan` | Verify runtime secrets and live requests |
| Auth | Invitation-only PKCE flow and privileged-role MFA gate are in code | Verify magic-link redirect/template; set trusted owner app_metadata flag; test MFA and institution bootstrap |
| Institution data | No institution or membership rows yet | Create first institution through the authorized AAL2 owner flow |
| RFID hardware | Web-side device registry and scan endpoint exist | Companion firmware, TLS trust, physical reader and hardware-in-loop tests |

The production domain is a deployment target, not a claim that the site is publicly accessible or fully released. Do not enter real student data until the release gates below are complete.

## 2. Phase-by-phase roadmap status

### Phase 0 — product, architecture and delivery baseline
**Status:** Baseline committed. Product, design, architecture, data, permissions, threat model, privacy, QA, operations and release documents exist.

### Phase 1 — frontend and engineering foundation
**Status:** Implemented. React 19, TypeScript, Vite, responsive shell, routing, themes, accessibility foundations and CI are in place. Latest main CI run #86 passed.

### Phase 2 — identity, institution and authorization
**Implemented:** Supabase Auth integration, invitation-only sign-in, PKCE session handling, profiles, institutions, memberships, invitation hardening, tenant RLS, owner bootstrap RPC and TOTP MFA gate for owner/admin roles. Hosted identity and invitation migrations are applied.

**Implemented:** A first-institution setup screen is now available for accounts whose trusted app_metadata includes `can_create_institution=true`. The flow forces TOTP enrollment/challenge (AAL2), then calls the existing guarded `create_institution_with_owner` RPC and refreshes memberships.

**Open:** Magic-link redirect is not yet verified. A prior link opened `http://localhost:3000`; a later send was logged with the production redirect, so a stale email or Magic Link template using `{{ .SiteURL }}` may be responsible. Avoid repeated requests while rate-limited. Set Supabase Site URL to the production Vercel origin, add the exact production redirect, and use `{{ .RedirectTo }}` in the Magic Link template. See [Auth setup runbook](AUTH_SETUP.md).

The account still has no active institution membership. A trusted administrator must merge `can_create_institution=true` into the intended owner's **app_metadata** (preserving provider keys); the owner must then sign in, complete TOTP and create the institution through the guarded UI. Never use user_metadata or ad-hoc SQL to bypass the gate.

### Phase 3 — core records
**Implemented:** institution-scoped classes, students, faculty/class assignments, RFID credential issue/revoke, CSV import preview and record editing. Hosted core-record migrations are applied.

**Implemented:** operator student lookup is available through a minimal SECURITY DEFINER RPC, requiring active operator membership in the supplied active institution and returning at most 20 minimal rows. Direct student-table reads and all write/RFID permissions remain denied to operators. The hosted migration is applied.

**Open:** verify live operator lookup, CRUD, CSV validation and tenant isolation after onboarding.

### Phase 4 — attendance engine
**Implemented:** atomic IN/OUT state transitions, session locking, idempotency, immutable attendance event history, manual recording, audited corrections and the /attendance workspace. PR #8 and main CI passed, including 28 attendance pgTAP assertions. Hosted attendance migration is applied.

**Open:** live attendance acceptance with an onboarded institution, timezone and authorized roles.

### Phase 5 — device registry and secure scan ingest
**Implemented:** tenant-scoped device registry, one-time 256-bit device credentials, rotation/revocation, service-side token hashing, HMAC UID lookup, timestamp freshness, request idempotency, rate limiting and the /devices workspace. PR #9 and main CI passed, including 48 device registry/scan pgTAP assertions and Edge Function tests. Hosted device migration is applied; `attendance-scan` is ACTIVE with platform JWT verification disabled intentionally because it uses per-device bearer authentication.

**Open:** confirm `RFID_HMAC_SECRET` is configured with at least 32 random bytes; verify `APP_ORIGIN` against the actual Vercel origin; run a live authenticated device request after provisioning. Companion ESP8266 firmware source and PlatformIO build live in the separate hardware repository; the hardware CI compile is green. No physical firmware flash or hardware-in-loop test has been performed.

### Phase 6 — reports and operations
**Merged foundation:** database-backed Reports workspace with institution-scoped date/class filters, attendance-session summaries, daily activity bars and CSV export. Branded loader, favicon, route entrance transitions, count-up metrics, rising report bars and reduced-motion handling are merged in PR #10. CI run #50575089258 passed all three jobs.

**Implemented and merged:** Team & roles includes the tenant-scoped member directory, Edge Function invitations, audited role changes and suspension/reactivation. Institution Settings uses an owner-only audited RPC for name/timezone updates. The role-scoped Audit log is read-only and shows the latest 100 institution events with search and outcome filters. Direct authenticated membership/institution writes are revoked; required Edge Function service-role grants are tracked in migrations.

**Open:** notifications and broader overview/reconciliation workflows; live-test invitations, role changes, settings and audit visibility after owner onboarding. Overview remains explicitly labelled synthetic preview content.

### Phase 7 — security, accessibility and release hardening
**Open:** hosted negative tests, independent security review, accessible interaction review, responsive QA, performance, privacy/retention approval, monitoring, backup/restore rehearsal and incident response.

### Phase 8 — deployment and controlled release
**Deployment exists:** Vercel production deployment is READY and Supabase backend services are active.

**Release is not complete:** confirm access policy, finish Auth/onboarding, verify secrets, run end-to-end acceptance, and complete rollback/recovery and owner sign-off.

## 3. Hosted Supabase evidence

Project ref: `naueetpouqmhchyepxix` (ACTIVE_HEALTHY).

Recorded hosted migrations:
- identity and memberships
- invitation security
- core records
- member profile visibility
- RFID credential rate limit
- RFID audit actor
- attendance engine
- device registry
- service-role audit read grant
- service-role RFID credential access grant
- operator student lookup
- team/settings operations
- service-role grant reconciliation

Observed public tables (18): profiles, institutions, memberships, audit_events, invitation_rate_limits, classes, students, faculty_class_assignments, rfid_credentials, rfid_credential_rate_limits, attendance_sessions, attendance_events, attendance_adjustments, devices, device_credentials, device_admin_rate_limits, device_scan_requests and device_scan_rate_limits. RLS is enabled on all 18.

All four deployed functions are ACTIVE:
- `invite-member` — JWT verification enabled.
- `manage-rfid-credential` — JWT verification enabled.
- `manage-device` — JWT verification enabled.
- `attendance-scan` — JWT verification disabled intentionally; custom device bearer authentication is enforced in the function.

No institution or membership rows exist yet. A profile row exists, but no active institution has been bootstrapped.

## 4. Security advisor findings to resolve or document

The latest Supabase security advisor returned:
- Seven INFO findings for RLS-enabled service-only tables with no browser policies. This is expected for internal rate-limit, device credential, scan request and RFID fingerprint tables, but verify their grants remain service-role-only.
- Nine WARN findings for SECURITY DEFINER functions callable by authenticated users. Some are intentional policy helpers or guarded RPCs; review each function body and EXECUTE grants individually. Do not blanket-revoke functions used by RLS or privileged flows.
- One WARN finding: leaked-password protection is disabled. Enable it in Supabase Auth security settings before production onboarding.

## 5. Immediate release blockers and owner actions

1. **Auth redirect:** set Supabase Site URL and Additional Redirect URLs to the production Vercel origin, and ensure the Magic Link template uses `{{ .RedirectTo }}`. Do not request another email until the rate limit clears.
2. **Owner bootstrap:** merge `can_create_institution=true` into the intended owner's trusted app_metadata, preserving existing provider keys. The owner then completes TOTP and creates the institution through the guarded UI/RPC.
3. **Secrets:** verify `APP_ORIGIN` and `RFID_HMAC_SECRET` in Supabase Function Secrets. Do not paste secret values into chat, GitHub or browser variables.
4. **Vercel access:** production SSO protection is now limited to previews; confirm reviewer access from a clean browser. Preview deployments remain protected.
5. **Functional acceptance:** run invitation/sign-in, MFA, create institution, add class/student, operator lookup, issue RFID credential, provision reader, IN scan, OUT scan, daily-limit rejection, attendance register and report export.
6. **Hardware acceptance:** configure the verified TLS root CA locally, flash the ESP8266, test real card reads and confirm server-authoritative attendance.
7. **Release review:** complete the release checklist, including security advisor review, accessibility, privacy, backup/restore and monitoring.

## 6. Repository and companion hardware project

The RFID hardware/firmware project is maintained separately at [Imhamza86/RFID-Smart-Attendance-System](https://github.com/Imhamza86/RFID-Smart-Attendance-System). It has its own dashboard, firmware and CI. The legacy Apps Script/Sheets contract is prototype history; the target device contract is this repository's [RFID protocol](RFID_PROTOCOL.md). Do not copy web credentials, service-role keys or Supabase function secrets into the hardware website.

## 7. Verification vocabulary

- **Implemented:** source code exists.
- **CI-verified:** the stated automated workflow passed.
- **Hosted:** the migration or function is present in the Supabase project.
- **Deployed:** a hosting provider reports a successful deployment.
- **Live-verified:** a real request or user journey was exercised against the deployed service.
- **Integrated:** connected components were tested together.
- **Hardware-verified:** the actual board and peripherals were physically tested.

These terms are not interchangeable. Update this file only when new evidence exists.
