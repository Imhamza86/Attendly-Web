# Attendly-Web project status

**Last reviewed:** 2026-12-19  
**Current phase:** Phase 3 — core records (database foundation in implementation).

## Completed implementation
- React/TypeScript/Vite shell, routing, responsive navigation, synthetic preview, theme toggle and keyboard search.
- Supabase browser client uses PKCE and tab-scoped session storage. The service-role key is never shipped to the browser.
- Invitation-only sign-in configuration, membership loading, institution context and sign-out.
- Owner/admin TOTP enrollment and challenge gate. Database role predicates require JWT AAL2 for privileged roles.
- PostgreSQL tenant foundation: profiles, institutions, memberships and audit events, with row-level security.
- Restricted institution bootstrap using trusted `app_metadata` and AAL2. Clients cannot assign the owner role.
- Phase 2 invitation hardening: verified bearer token, bounded input, fail-closed authorization, atomic invitation throttling, email-verification activation and column-level profile updates.

## Phase 3 implementation in progress
- Added migration `20261219000300_core_records.sql` for institution-scoped classes, students, time-bounded faculty/class assignments and server-only RFID credential fingerprints.
- Added same-institution composite foreign keys, per-institution student-number uniqueness, validation constraints, audit triggers and class-scoped faculty RLS.
- Restricted mutation grants to approved columns; faculty cannot create or modify core records.
- RFID credential fingerprints have no browser-role grants or policies; issuance and lookup remain trusted-server operations.
- Added pgTAP coverage for assigned-class visibility, student access, admin CRUD, duplicate student numbers, audit records and RFID privilege boundaries; PR CI run #37 passed all 29 database tests and the frontend quality job.
- Added Supabase-backed Students and Classes workspace screens with institution-scoped loading, search, admin create, lifecycle actions and honest no-backend states. The routes are covered by UI tests.
- Operator student lookup, faculty assignment management UI, RFID issuance/revocation workflow and import preview remain outstanding.
- This phase is not complete until the hosted development migration is reviewed/applied and the remaining record workflows are implemented and tested.

## Verification status
- PR [#1](https://github.com/Imhamza86/Attendly-Web/pull/1) merged as `16f6bf807272225ac54b2eb24385c793a489d003`; its PR CI run [#27](https://github.com/Imhamza86/Attendly-Web/actions/runs/50495562216) passed both jobs.
- The subsequent main push run [#28](https://github.com/Imhamza86/Attendly-Web/actions/runs/50495703751) was cancelled: frontend typecheck, lint and unit tests completed successfully, but production build was cancelled; the database job was cancelled during local Supabase startup. Treat main-branch CI as not fully verified.
- A Phase 3 branch is under development. Its full CI result is pending.
- No hosted migration has been run. The development deployment workflow requires GitHub Actions repository secrets `SUPABASE_ACCESS_TOKEN` and `SUPABASE_DB_PASSWORD`. The project ref is pinned in the workflow as `naueetpouqmhchyepxix`.
- The deployment workflow defaults to dry-run. Review the output before explicitly selecting `apply_migrations=true` to change the hosted development database.
- The invitation Edge Function is not deployed. Runtime configuration, especially exact `APP_ORIGIN`, must be set before deployment and live Auth/MFA/invitation tests.
- Hosted Auth redirect URLs, email sender/domain configuration, institution role-policy approval, backup/recovery checks and live security testing remain open.

## Safety boundary
Local implementation and CI are not a production security certification. Do not use real student data until hosted RLS, MFA, invitation lifecycle, audit access, privacy obligations, backups and operational controls have been verified. No production-ready or OWASP ASVS conformance claim is made.
