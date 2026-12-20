# Attendly implementation roadmap

**Status:** Active implementation. Phases 0–5 web-side work is merged and CI-green; the initial Phase 6 reporting/branding/motion batch is merged and CI-green. Firmware/hardware integration and hosted backend deployment remain separate gates. See [project status](PROJECT_STATUS.md).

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
**Gate:** Code and local pgTAP coverage are implemented; hosted migration, live MFA/invitation tests and institution-policy approval remain before real data.

## Phase 3 — Core records
- Classes, faculty assignments, students and RFID credential lifecycle.
- Import validation/preview and safe export foundation.
**Current work:** Core-record schema, tenant RLS, Students/Classes screens, faculty assignment UI, RFID credential issue/revoke, CSV import preview and student/class editing are merged (PRs #2–7). Operator student lookup and hosted migration remain open.
**Gate:** CI passes; CRUD scope, audit, tenant isolation and validation tests pass; hosted development migration is reviewed and applied.

## Phase 4 — Attendance engine
- Atomic scan function, idempotency, per-student/day lock and unique constraints.
- Attendance register, event history, adjustments and reconciliation.
**Current work:** PR #8 is merged. Session/event/adjustment schema, scoped manual and correction RPCs, RLS, append-only history and the /attendance workspace passed PR and main-branch CI, including 28 pgTAP assertions. Hosted migration remains a separate approved step.
**Gate:** First IN, second OUT, duplicate/replay protection, unknown/inactive rejection, current-local-date manual entry, faculty scope, AAL2 corrections, audit history and concurrency tests pass.

## Phase 5 — Device integration
- Device registry and credential provisioning/rotation/revocation.
- ESP8266 protocol implementation, TLS validation, device diagnostics and failure behaviour.
- Hardware-in-loop tests.
**Current work:** PR #9 is merged and CI-green. Web-side registry, one-time credentials, rotate/revoke, trusted scan endpoint, HMAC card lookup, idempotent scan cache, rate limits and Devices workspace are implemented. Firmware integration and hardware-in-loop tests remain separate; the hardware repository is unchanged.
**Gate:** Physical reader produces verified server-confirmed events; no fake live state.

## Phase 6 — Reports and operations
- Overview, reports, filters, notifications, exports, settings and audit viewer.
- Reconciliation and performance tests.
**Gate:** Metrics reconcile to canonical events; exports scoped and audited.

## Phase 7 — Security hardening and release readiness
- ASVS-based verification, independent security review, accessibility, performance, backup restore, monitoring, incident response and privacy review.
**Gate:** Release checklist signed; no critical/high unresolved risk without explicit owner acceptance.

## Phase 8 — Deployment (requires explicit approval)
- Select hosting/provider and budget.
- Configure staging then production, domain, TLS, secrets, backups, alerts and release workflow.
- Controlled pilot before wider onboarding.
**Gate:** Owner approval, rollback and recovery tested.

## Iteration protocol

At the end of each phase report:
1. Files changed and commit SHA.
2. Features genuinely implemented.
3. Commands/tests run with exact results.
4. Screens/flows manually verified and viewport.
5. Remaining dependencies, risks and untested items.
6. Next phase proposal.

Do not move to the next phase if a gate fails. The owner may approve a documented exception, but it must remain visible.
