<div align="center">

# Attendly

### Attendance, made accountable.

A secure, institution-scoped attendance workspace connecting staff operations, auditable attendance records and provisioned RFID readers.

[![Attendly CI](https://github.com/Imhamza86/Attendly-Web/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Imhamza86/Attendly-Web/actions/workflows/ci.yml)
[![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-646cff?logo=vite&logoColor=white)](https://vite.dev/)

[**Open web deployment**](https://attendly-web-imhamza86.vercel.app) · [Roadmap](docs/ROADMAP.md) · [Project status](docs/PROJECT_STATUS.md) · [RFID protocol](docs/RFID_PROTOCOL.md)

</div>

---

> **Release status — 21 December 2026:** the web application is deployed to Vercel; the latest production deployment is READY and production SSO protection is limited to preview deployments. Thirteen Supabase migrations and four Edge Functions are hosted. Main CI run [#115](https://github.com/Imhamza86/Attendly-Web/actions/runs/50668804458) passed all three jobs. Owner-bootstrap, operator-lookup, Team, Settings and Audit log code is merged, but Auth URL/email-template configuration, owner authorization, first institution creation and live end-to-end acceptance remain open. A clean-browser reviewer test is still required. **Do not enter real student data yet.**

## What Attendly does

Attendly is the web platform for an RFID attendance system used by educational institutions. It separates human staff access from device identity and keeps attendance decisions on the trusted backend.

| Workspace | Current implementation |
|---|---|
| Overview | Clearly labelled synthetic preview; not live metrics |
| Attendance | Institution-scoped daily register, manual entries, event history and audited corrections |
| Students | Student/class records, lifecycle controls, editing, CSV import preview and read-only operator lookup |
| Classes | Institution-scoped classes and faculty assignments |
| Devices | Device registry, provisioning, one-time credentials, rotation and revocation |
| Reports | Database-backed session summaries, date/class filters and CSV export |
| Team & Settings | Institution-scoped member directory, email invitations, audited role/suspension controls and owner-only institution settings |

## Architecture

```text
Staff browser
  └─ Supabase Auth (invitation-only, PKCE, MFA for privileged roles)
       └─ Attendly-Web (React + TypeScript + Vite on Vercel)
            └─ Supabase Postgres (tenant RLS, attendance events, audit)
            └─ Supabase Edge Functions (privileged operations)

ESP8266 + RC522
  └─ per-device bearer credential over validated HTTPS
       └─ attendance-scan Edge Function
            └─ atomic, idempotent attendance transaction
```

- **Browser:** presentation and user interaction only. It never receives a service-role key or decides attendance.
- **Database:** institution isolation, constraints, RLS, append-only event history and correction records.
- **Edge Functions:** invitation, RFID credential, device lifecycle and device scan operations.
- **Reader:** unique, revocable device credential; the server derives student, institution, date and IN/OUT state.

The hardware companion repository is separate: [RFID-Smart-Attendance-System](https://github.com/Imhamza86/RFID-Smart-Attendance-System). Its legacy Google Apps Script/Sheets work is retained as a prototype history; the current firmware target is the Supabase device protocol in this repository. The two repositories have separate source, CI, deployments and release gates.

## Implementation and verification

### Merged web capabilities

- Phase 2 identity, institution membership, invitation hardening, MFA gate and MFA-protected first-institution owner bootstrap UI.
- Phase 3 minimal operator student lookup through a tenant-checked read-only RPC; direct student-table access and write permissions remain denied to operators.
- Phase 6 Team & roles, institution Settings and read-only Audit log workspaces, backed by audited RPCs and narrowly scoped Edge Function service-role grants.
- Phase 3 institution-scoped classes, students, faculty assignments, RFID credential lifecycle, CSV import preview and editing.
- Phase 4 atomic attendance sessions, IN/OUT event history, idempotency, manual attendance and audited corrections.
- Phase 5 device registry, one-time per-device credentials, rotation/revocation, secure scan ingest and Devices workspace.
- Initial Phase 6 Reports workspace, branded loader, favicon, route transitions, count-up metrics, rising chart bars and reduced-motion support.

### Hosted environment observed

- Supabase project: active/healthy.
- Thirteen hosted migrations recorded, including the operator student lookup migration and the two service-role grant adjustments.
- Eighteen public tables observed; RLS is enabled on all eighteen.
- Four Edge Functions are ACTIVE: `invite-member`, `manage-rfid-credential`, `manage-device` and `attendance-scan`.
- Latest recorded main CI run: [Attendly CI run #104](https://github.com/Imhamza86/Attendly-Web/actions/runs/50666264912) — frontend typecheck/lint/tests/build, database migration/RLS tests and Edge Function typecheck/tests all succeeded.
- Vercel deployment: [Attendly Web](https://attendly-web-imhamza86.vercel.app). The deployment status was READY at the last verification.

These are deployment and CI observations, not proof of a fully accepted user journey. The hosted institution and membership tables currently have no institution/member rows, so the staff workspace is not yet onboarded with a real institution.

### Remaining release gates

1. Correct Supabase Auth URL Configuration and the Magic Link template (`{{ .RedirectTo }}`); the localhost redirect report remains unverified. Do not repeatedly request emails while rate-limited.
2. Merge `can_create_institution=true` into the intended owner's trusted app_metadata, complete TOTP enrollment/challenge and create the first institution through the guarded UI/RPC.
3. Live-verify operator lookup, student/class CRUD, CSV validation, Team invitations/role changes, Settings and tenant isolation after onboarding.
4. Verify Edge Function secrets, including the RFID HMAC secret, without exposing values in source control or chat.
5. Complete live invitation, attendance, report export and device-scan acceptance tests.
6. Complete security, privacy, accessibility, backup/restore, monitoring and release checklist reviews.
7. Test the production URL from a clean browser; preview deployments remain SSO-protected while production is configured for public access.

No production-readiness, security certification, physical RFID integration or hardware-in-loop claim is made.

## Getting started

Requirements: Node.js 20.19+ and npm 10+.

```bash
git clone https://github.com/Imhamza86/Attendly-Web.git
cd Attendly-Web
npm install
cp .env.example .env.local
npm run dev
```

Configure only the public Supabase project URL and publishable/anon browser key in the local Vite environment. Never place a service-role key or device credential in a `VITE_*` variable.

Quality checks:

```bash
npm run check
npm run db:test
```

## Project documentation

- [Implementation roadmap](docs/ROADMAP.md)
- [Live project status and evidence](docs/PROJECT_STATUS.md)
- [RFID device protocol](docs/RFID_PROTOCOL.md)
- [Supabase Auth and owner bootstrap setup](docs/AUTH_SETUP.md)
- [Companion hardware integration](docs/HARDWARE_INTEGRATION.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Data model](docs/DATA_MODEL.md)
- [Permissions](docs/PERMISSIONS.md)
- [Security policy](SECURITY.md)
- [Threat model](docs/THREAT_MODEL.md)
- [Privacy](docs/PRIVACY.md)
- [Deployment plan](docs/DEPLOYMENT.md)
- [Release checklist](docs/RELEASE_CHECKLIST.md)

## License

No open-source license has been selected. Until one is added, do not assume permission to reuse or redistribute this repository.
