# Attendly-Web project status

**Last reviewed:** 2026-12-20  
**Current phase:** Phase 6 — reports and operations (reporting workspace and shared motion/branding foundation in implementation; live backend configuration remains pending).

## Completed implementation
- React/TypeScript/Vite shell, routing, responsive navigation, synthetic preview, theme toggle and keyboard search.
- Supabase browser client uses PKCE and tab-scoped session storage. The service-role key is never shipped to the browser.
- Invitation-only sign-in configuration, membership loading, institution context and sign-out.
- Owner/admin TOTP enrollment and challenge gate. Database role predicates require JWT AAL2 for privileged roles.
- PostgreSQL tenant foundation: profiles, institutions, memberships and audit events, with row-level security.
- Restricted institution bootstrap using trusted `app_metadata` and AAL2. Clients cannot assign the owner role.
- Phase 2 invitation hardening: verified bearer token, bounded input, fail-closed authorization, atomic invitation throttling, email-verification activation and column-level profile updates.

## Phase 3 core records — implementation merged
- Added migration `20261219000300_core_records.sql` for institution-scoped classes, students, time-bounded faculty/class assignments and server-only RFID credential fingerprints.
- Added same-institution composite foreign keys, per-institution student-number uniqueness, validation constraints, audit triggers and class-scoped faculty RLS.
- Restricted mutation grants to approved columns; faculty cannot create or modify core records.
- RFID credential fingerprints have no browser-role grants or policies; issuance and lookup remain trusted-server operations.
- Added pgTAP coverage for assigned-class visibility, student access, admin CRUD, duplicate student numbers, audit records and RFID privilege boundaries; PR CI run #37 passed all 29 database tests and the frontend quality job.
- Added Supabase-backed Students and Classes workspace screens with institution-scoped loading, search, admin create, lifecycle actions and honest no-backend states. PR #3 merged; frontend checks and all 29 database tests passed in CI run #40.
- Added migration `20261219000400_member_profile_visibility.sql` so AAL2 owners/admins can see only active member display profiles inside their own institution; self-only access remains for other roles.
- Added pgTAP tests for self-profile access, faculty isolation, admin MFA enforcement and cross-tenant profile isolation.
- Added faculty assignment management UI for owners/admins, including active faculty selection, class assignment and end-date revocation. PR #4 merged; CI run #42 passed 35 pgTAP tests and frontend/production build checks.
- Added secure RFID credential issue/revoke Edge Function and admin UI; PR #5 merged as `c55e5337d8ec90a44823320ff97d80aaa44bf6c6`.
- Added service-role-only RFID rate-limit storage and actor-attributed audit handling for service-managed issue/revoke operations.
- Added Deno tests for UID validation and tenant-scoped HMAC fingerprinting; Edge Function typecheck and test checks are part of CI.
- Added validated student CSV import preview (PR #6, merge `92760748bff90c72d1bf209571587b8b8c611464`) and admin student/class editing (PR #7, merge `25c2b085d724680ec868228fb37782a20152ba03`).
- Operator student lookup remains outstanding; CSV import preview, record editing and RFID credential lifecycle are merged.
- Core-record implementation is merged; hosted development migration and the remaining operator lookup workflow are still open before live use.

## Phase 4 complete and merged
- Added migration `20261219000700_attendance_engine.sql` for tenant-scoped daily sessions, immutable IN/OUT event history and append-only correction records.
- Added server-side timezone/date checks, per-session row locking, institution-scoped idempotency, active student/class validation, same-day manual recording and same-session-date corrections.
- Added owner/admin AAL2 and assigned-faculty manual attendance RPC authorization; the trusted event processor remains service-role-only.
- Added RLS read scope, direct browser write denial and append-only triggers.
- Added 28 pgTAP assertions for state transitions, idempotency, backdated manual rejection, faculty class scope, MFA, correction date boundaries, audit attribution and append-only history.
- Integrated the database-backed Attendance workspace at `/attendance`: class/date filters, daily summary, manual IN/OUT actions, immutable event history and audited correction history.
- PR [#8](https://github.com/Imhamza86/Attendly-Web/pull/8) merged as `f38e2a5eabf5d8d9a85ab44f263d519d1ca462fe`. PR CI run [#50567080593](https://github.com/Imhamza86/Attendly-Web/actions/runs/50567080593) passed all three jobs, including all 28 attendance pgTAP assertions.
- Main-branch verification run [#50567222727](https://github.com/Imhamza86/Attendly-Web/actions/runs/50567222727) also passed all three jobs. No hosted migration has been applied. RFID device ingestion remains Phase 5; the hardware repository is unchanged.

## Phase 5 web-side device integration complete and merged
- Added institution-scoped `devices` and versioned `device_credentials` tables, same-tenant class assignment, RLS read scope and service-role-only credential hashes.
- Added atomic provision/rotate/revoke RPCs, owner/admin AAL2 Edge Function, one-time random 256-bit bearer credentials, audit events and per-actor hourly operation limits.
- Added `attendance-scan` Edge Function with custom device bearer authentication, HMAC card fingerprint lookup, five-minute timestamp validation, 60/minute per-device rate limiting and idempotent response caching.
- Added a database scan transaction that locks the student/day session and selects IN/OUT atomically; unknown, inactive, class-mismatched, stale and third scans are rejected.
- Added the Devices workspace with RLS-scoped status, class assignment, provision, one-time credential display/copy, rotation and revocation.
- Added 48 pgTAP device registry/scan assertions and Deno tests for device tokens, hashing, timestamp/request ID validation and firmware version handling.
- PR [#9](https://github.com/Imhamza86/Attendly-Web/pull/9) merged as `fd19d73bc580d5d1d7553af3a492b5e3427c6c42`. PR CI [#50568321572](https://github.com/Imhamza86/Attendly-Web/actions/runs/50568321572) and main CI [#50568481335](https://github.com/Imhamza86/Attendly-Web/actions/runs/50568481335) both passed all three jobs, including 48 device registry/scan pgTAP assertions and Deno tests.
- The separate RFID hardware repository has not been modified. Firmware integration, electrical validation and hardware-in-loop verification remain outstanding.
- No hosted migration or Edge Function deployment has occurred; the hosted migration workflow and secrets/origin configuration remain separate release gates.

## Phase 6 — reports and operations (in progress)\n- Added a database-backed Reports workspace with institution-scoped date/class filters, session summaries, daily activity bars and CSV export. It queries saved attendance sessions and never substitutes synthetic values.\n- Added a branded Attendly startup/auth loader, SVG favicon, route entrance continuity, count-up metrics and rising report bars; reduced-motion preferences are respected.\n- The Overview remains clearly labelled synthetic demo content until a hosted Supabase environment is configured. Team/roles, settings, audit viewer, notifications and broader operations remain to be implemented.\n- PR [#10](https://github.com/Imhamza86/Attendly-Web/pull/10) merged as `afdc1056925af2462cba3208a02df8faa720e0b2`. CI run [#50575089258](https://github.com/Imhamza86/Attendly-Web/actions/runs/50575089258) passed all three jobs: frontend typecheck/lint/unit tests/production build, Supabase migration and RLS tests, and Edge Function typecheck/tests. Vercel preview build passed and the `/reports` deep link returned HTTP 200 after the SPA rewrite.\n- Hosted Supabase migration, Edge Function deployment and live Supabase connection remain unperformed; no production backend is connected yet.\n\n## Verification status
- PR [#1](https://github.com/Imhamza86/Attendly-Web/pull/1) merged as `16f6bf807272225ac54b2eb24385c793a489d003`; its PR CI run [#27](https://github.com/Imhamza86/Attendly-Web/actions/runs/50495562216) passed both jobs.
- PR [#2](https://github.com/Imhamza86/Attendly-Web/pull/2) merged as `6fe08b59815da2ece31e81e0376b25e54057d1ee`; CI run [#37](https://github.com/Imhamza86/Attendly-Web/actions/runs/50497401296) passed frontend checks and 29 pgTAP tests.
- PR [#3](https://github.com/Imhamza86/Attendly-Web/pull/3) merged as `5150a3738e0c084a914a4cd38e94d5ba353fb2f6`; CI run [#40](https://github.com/Imhamza86/Attendly-Web/actions/runs/50498061345) passed frontend checks and 29 pgTAP tests.
- PR [#4](https://github.com/Imhamza86/Attendly-Web/pull/4) merged as `f7d3669a12512932f73075313b1ceccceac9727e`; CI run [#42](https://github.com/Imhamza86/Attendly-Web/actions/runs/50498468645) passed frontend checks and 35 pgTAP tests.
- Historical main push run #28 was cancelled, but main-branch re-verification run [#38](https://github.com/Imhamza86/Attendly-Web/actions/runs/50497562932) and post-PR #3 run [#41](https://github.com/Imhamza86/Attendly-Web/actions/runs/50498197317) passed both jobs.
- RFID credential management is merged; hosted Edge Function deployment and live origin/secret verification remain pending.
- No hosted migration or Edge Function deployment has been run. The development migration workflow requires GitHub Actions repository secrets `SUPABASE_ACCESS_TOKEN` and `SUPABASE_DB_PASSWORD`. RFID Edge Function deployment additionally requires Supabase function secrets `APP_ORIGIN` (exact deployed frontend origin) and `RFID_HMAC_SECRET` (at least 32 random bytes). The project ref is pinned in the workflow as `naueetpouqmhchyepxix`.
- The deployment workflow defaults to dry-run. Review the output before explicitly selecting `apply_migrations=true` to change the hosted development database.
- The invitation Edge Function is not deployed. Runtime configuration, especially exact `APP_ORIGIN`, must be set before deployment and live Auth/MFA/invitation tests.
- Hosted Auth redirect URLs, email sender/domain configuration, institution role-policy approval, backup/recovery checks and live security testing remain open.

## Safety boundary
Local implementation and CI are not a production security certification. Do not use real student data until hosted RLS, MFA, invitation lifecycle, audit access, privacy obligations, backups and operational controls have been verified. No production-ready or OWASP ASVS conformance claim is made.
