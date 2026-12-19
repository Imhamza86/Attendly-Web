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
- Added Supabase-backed Students and Classes workspace screens with institution-scoped loading, search, admin create, lifecycle actions and honest no-backend states. PR #3 merged; frontend checks and all 29 database tests passed in CI run #40.
- Added migration `20261219000400_member_profile_visibility.sql` so AAL2 owners/admins can see only active member display profiles inside their own institution; self-only access remains for other roles.
- Added pgTAP tests for self-profile access, faculty isolation, admin MFA enforcement and cross-tenant profile isolation.
- Added faculty assignment management UI for owners/admins, including active faculty selection, class assignment and end-date revocation. PR #4 merged; CI run #42 passed 35 pgTAP tests and frontend/production build checks.
- Added RFID credential management Edge Function in the current PR: validates administrator AAL2 and tenant membership, HMAC-fingerprints normalized UIDs, never returns/stores raw UIDs, supports list/issue/revoke, and applies an atomic hourly limit.
- Added service-role-only RFID rate-limit storage and actor-attributed audit handling for service-managed issue/revoke operations.
- Added Deno tests for UID validation and tenant-scoped HMAC fingerprinting; Edge Function typecheck/test job is being added to CI.
- Added admin-only RFID card management UI; deployment remains blocked on the hosted function secret and app origin configuration.
- Operator student lookup and import preview remain outstanding.
- This phase is not complete until the hosted development migration is reviewed/applied and the remaining record workflows are implemented and tested.

## Verification status
- PR [#1](https://github.com/Imhamza86/Attendly-Web/pull/1) merged as `16f6bf807272225ac54b2eb24385c793a489d003`; its PR CI run [#27](https://github.com/Imhamza86/Attendly-Web/actions/runs/50495562216) passed both jobs.
- PR [#2](https://github.com/Imhamza86/Attendly-Web/pull/2) merged as `6fe08b59815da2ece31e81e0376b25e54057d1ee`; CI run [#37](https://github.com/Imhamza86/Attendly-Web/actions/runs/50497401296) passed frontend checks and 29 pgTAP tests.
- PR [#3](https://github.com/Imhamza86/Attendly-Web/pull/3) merged as `5150a3738e0c084a914a4cd38e94d5ba353fb2f6`; CI run [#40](https://github.com/Imhamza86/Attendly-Web/actions/runs/50498061345) passed frontend checks and 29 pgTAP tests.
- PR [#4](https://github.com/Imhamza86/Attendly-Web/pull/4) merged as `f7d3669a12512932f73075313b1ceccceac9727e`; CI run [#42](https://github.com/Imhamza86/Attendly-Web/actions/runs/50498468645) passed frontend checks and 35 pgTAP tests.
- Historical main push run #28 was cancelled, but main-branch re-verification run [#38](https://github.com/Imhamza86/Attendly-Web/actions/runs/50497562932) and post-PR #3 run [#41](https://github.com/Imhamza86/Attendly-Web/actions/runs/50498197317) passed both jobs.
- The RFID credential management branch is under development; its CI result is pending.
- No hosted migration or Edge Function deployment has been run. The development migration workflow requires GitHub Actions repository secrets `SUPABASE_ACCESS_TOKEN` and `SUPABASE_DB_PASSWORD`. RFID Edge Function deployment additionally requires Supabase function secrets `APP_ORIGIN` (exact deployed frontend origin) and `RFID_HMAC_SECRET` (at least 32 random bytes). The project ref is pinned in the workflow as `naueetpouqmhchyepxix`.
- The deployment workflow defaults to dry-run. Review the output before explicitly selecting `apply_migrations=true` to change the hosted development database.
- The invitation Edge Function is not deployed. Runtime configuration, especially exact `APP_ORIGIN`, must be set before deployment and live Auth/MFA/invitation tests.
- Hosted Auth redirect URLs, email sender/domain configuration, institution role-policy approval, backup/recovery checks and live security testing remain open.

## Safety boundary
Local implementation and CI are not a production security certification. Do not use real student data until hosted RLS, MFA, invitation lifecycle, audit access, privacy obligations, backups and operational controls have been verified. No production-ready or OWASP ASVS conformance claim is made.
