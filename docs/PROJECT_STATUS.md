# Attendly-Web project status

**Last reviewed:** 21 December 2026  
**Current delivery position:** Web implementation through Phase 5 is merged; the first Phase 6 reports/branding/motion batch is merged. Hosted Supabase migrations and Edge Functions are deployed, and Vercel has a READY deployment. Authentication onboarding and live end-to-end acceptance remain release blockers.

## 1. Current release snapshot

| Area | Verified state | Remaining work |
|---|---|---|
| GitHub main CI | Run [#50575262729](https://github.com/Imhamza86/Attendly-Web/actions/runs/50575262729) passed all 3 jobs | Continue green checks for every new PR |
| Vercel | Latest recorded production deployment READY at [attendly-web-imhamza86.vercel.app](https://attendly-web-imhamza86.vercel.app) | Confirm intended reviewer access; Deployment Protection may gate the URL |
| Supabase project | ACTIVE_HEALTHY | Verify live user journeys |
| Hosted migrations | 10 migration records applied | Reconcile the two service-role grant adjustments into tracked migration history |
| Public database | 18 tables observed; all 18 have RLS enabled | Run hosted role/tenant negative tests |
| Edge Functions | 4 ACTIVE: `invite-member`, `manage-rfid-credential`, `manage-device`, `attendance-scan` | Verify runtime secrets and live requests |
| Auth | Invitation-only PKCE flow and privileged-role MFA gate are in code | Fix/verify magic-link redirect; complete owner bootstrap and institution onboarding |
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

**Open:** Magic-link redirect issue is not yet verified as resolved. A sign-in link previously opened `http://localhost:3000`; a later send was logged with the production redirect, so an older email may have been clicked. Avoid sending repeated emails while rate-limited. Verify Supabase Authentication → URL Configuration: Site URL should be the intended Vercel origin and the exact production origin must be in Additional Redirect URLs. Also inspect Authentication → Email Templates → Magic Link: when the request supplies emailRedirectTo, use {{ .RedirectTo }} rather than constructing the link from {{ .SiteURL }}. See [Auth setup runbook](AUTH_SETUP.md). Then test one fresh link after the rate limit clears.

The signed-in account currently has no active institution membership. The first institution requires the trusted `can_create_institution` app-metadata authorization and AAL2. Do not bypass this gate or grant owner privileges through ad-hoc SQL. Complete TOTP enrollment/challenge first, then use the approved owner bootstrap process.

### Phase 3 — core records
**Implemented:** institution-scoped classes, students, faculty/class assignments, RFID credential issue/revoke, CSV import preview and record editing. Hosted core-record migrations are applied.

**Open:** operator student lookup remains outstanding. Verify live CRUD, CSV validation and tenant isolation after onboarding.

### Phase 4 — attendance engine
**Implemented:** atomic IN/OUT state transitions, session locking, idempotency, immutable attendance event history, manual recording, audited corrections and the /attendance workspace. PR #8 and main CI passed, including 28 attendance pgTAP assertions. Hosted attendance migration is applied.

**Open:** live attendance acceptance with an onboarded institution, timezone and authorized roles.

### Phase 5 — device registry and secure scan ingest
**Implemented:** tenant-scoped device registry, one-time 256-bit device credentials, rotation/revocation, service-side token hashing, HMAC UID lookup, timestamp freshness, request idempotency, rate limiting and the /devices workspace. PR #9 and main CI passed, including 48 device registry/scan pgTAP assertions and Edge Function tests. Hosted device migration is applied; `attendance-scan` is ACTIVE with platform JWT verification disabled intentionally because it uses per-device bearer authentication.

**Open:** confirm `RFID_HMAC_SECRET` is configured with at least 32 random bytes; verify `APP_ORIGIN` against the actual Vercel origin; run a live authenticated device request after provisioning. No physical firmware or hardware-in-loop test has been performed in this repository.

### Phase 6 — reports and operations
**Merged foundation:** database-backed Reports workspace with institution-scoped date/class filters, attendance-session summaries, daily activity bars and CSV export. Branded loader, favicon, route entrance transitions, count-up metrics, rising report bars and reduced-motion handling are merged in PR #10. CI run #50575089258 passed all three jobs.

**Open:** complete the remaining reporting/reconciliation needs and operational workspaces, including Team & roles, Settings, audit viewer, notifications and meaningful Overview data sourced from the database. Overview remains explicitly labelled synthetic preview content.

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

1. **Auth redirect:** in Supabase Dashboard → Authentication → URL Configuration, set Site URL to `https://attendly-web-imhamza86.vercel.app` and add that exact origin to Additional Redirect URLs. Keep localhost only for local development if required. Do not resend repeatedly while rate-limited.
2. **Owner bootstrap:** enable TOTP on the invited owner account, verify AAL2, then grant the approved `can_create_institution` app-metadata authorization through a trusted admin path and create the institution through the guarded RPC. Never bypass the checks.
3. **Secrets:** verify `APP_ORIGIN` and `RFID_HMAC_SECRET` in Supabase Function Secrets. Do not paste secret values into chat, GitHub or browser variables.
4. **Vercel access:** choose whether reviewers should access the Vercel deployment without Vercel authentication; configure Deployment Protection accordingly and test the URL from a clean browser.
5. **Functional acceptance:** run one end-to-end sequence after onboarding: invitation/sign-in, MFA, create institution, add class/student, issue RFID credential, provision reader, IN scan, OUT scan, daily-limit rejection, attendance register and report export.
6. **Release review:** complete the release checklist, including security advisor review, accessibility, privacy, backup/restore and monitoring.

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
