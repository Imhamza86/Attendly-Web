# Attendly implementation roadmap

**Status (21 December 2026):** Phases 0–5 web implementation is merged and CI-green; the first Phase 6 reports/branding/motion batch is merged and CI-green. Hosted Supabase migrations and four Edge Functions are deployed; Vercel has a READY deployment. Auth redirect/onboarding, operator lookup, remaining Phase 6 operations, release hardening and hardware-in-loop verification remain open. See [project status](PROJECT_STATUS.md).

## Phase 0 — Documentation and decisions
**Deliverables:** Product brief, design system, architecture, data model, API/device contract, security/threat model, privacy, UX, accessibility, QA, operations and release docs.  
**Gate:** Conflicts resolved, requirements traced, provider and legal assumptions clearly marked.

## Phase 1 — Repository and engineering foundation
- Inspect final repository state and preserve owner-supplied content.
- Establish React/TypeScript/Vite app, scripts, lint/typecheck/test/build, routing and CI.
- Implement design tokens, themes, accessible primitives and responsive shell.
- Add synthetic fixture data with explicit demo labels.
**Gate:** Clean build, CI green, no secrets, shell works at target viewports. Frontend foundation is implemented; main-branch CI re-verification is still required.

## Phase 2 — Identity, institution and authorization
- Connect approved auth provider in a development project.
- Profiles, institutions, memberships, invitations, MFA and session lifecycle.
- Database migrations, RLS and role/scope policies.
- Permission matrix and negative integration tests.
**Current status:** Identity/membership/invitation code is merged and hosted migrations are applied; the TOTP MFA gate is implemented. Magic-link redirect and first institution bootstrap are not yet live-verified. **Gate:** correct Supabase Site URL/redirect allowlist, complete owner AAL2 bootstrap, then pass live invitation and tenant-policy tests.

## Phase 3 — Core records
- Classes, faculty assignments, students and RFID credential lifecycle.
- Import validation/preview and safe export foundation.
**Current work:** Core-record schema, tenant RLS, Students/Classes screens, faculty assignment UI, RFID credential issue/revoke, CSV import preview and student/class editing are merged (PRs #2–7); hosted migration is applied. Operator student lookup and live CRUD/tenant-isolation acceptance remain open.
**Gate:** CI and hosted migration are green; complete operator lookup and live CRUD, audit, tenant-isolation and validation acceptance.

## Phase 4 — Attendance engine
- Atomic scan function, idempotency, per-student/day lock and unique constraints.
- Attendance register, event history, adjustments and reconciliation.
**Current work:** PR #8 is merged. Session/event/adjustment schema, scoped manual and correction RPCs, RLS, append-only history and the /attendance workspace passed PR and main-branch CI, including 28 pgTAP assertions. Hosted migration remains a separate approved step.
**Current status:** Hosted attendance migration is applied; PR/main CI passed 28 pgTAP assertions. **Gate:** live IN/OUT, duplicate/replay, unknown/inactive, timezone, faculty scope, AAL2 correction, audit and concurrency acceptance with an onboarded institution.

## Phase 5 — Device integration
- Device registry and credential provisioning/rotation/revocation.
- ESP8266 protocol implementation, TLS validation, device diagnostics and failure behaviour.
- Hardware-in-loop tests.
**Current work:** PR #9 is merged and CI-green. Web-side registry, one-time credentials, rotate/revoke, trusted scan endpoint, HMAC card lookup, idempotent scan cache, rate limits and Devices workspace are implemented; hosted migration and Edge Function are deployed. Companion firmware is being implemented in the separate RFID-Smart-Attendance-System repository. Runtime secret confirmation and hardware-in-loop tests remain separate gates.
**Gate:** Provision a device, verify the function secrets, flash firmware, and demonstrate a physical reader producing server-confirmed events; no fake live state.

## Phase 6 — Reports and operations
- Overview, reports, filters, notifications, exports, settings and audit viewer.
- Reconciliation and performance tests.
**Current work:** First Reports workspace and branded motion foundation are merged (PR #10) and use saved attendance sessions. Team/roles, Settings, audit viewer, notifications, broader Overview and reconciliation remain open. **Gate:** metrics reconcile to canonical events; exports are institution-scoped and audited.

## Phase 7 — Security hardening and release readiness
- ASVS-based verification, independent security review, accessibility, performance, backup restore, monitoring, incident response and privacy review.
**Gate:** Release checklist signed; no critical/high unresolved risk without explicit owner acceptance.

## Phase 8 — Deployment and controlled release
- Vercel deployment exists and reports READY; Supabase hosted migrations and Edge Functions are active.
- Confirm deployment access policy, Auth URL configuration, secrets, monitoring, backups and rollback/recovery.
- Complete controlled pilot before wider onboarding.
**Gate:** Owner approval, live acceptance, rollback and recovery tested.

## Iteration protocol

At the end of each phase report:
1. Files changed and commit SHA.
2. Features genuinely implemented.
3. Commands/tests run with exact results.
4. Screens/flows manually verified and viewport.
5. Remaining dependencies, risks and untested items.
6. Next phase proposal.

Do not move to the next phase if a gate fails. The owner may approve a documented exception, but it must remain visible.
