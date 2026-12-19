# Attendly-Web project status

**Last reviewed:** 2026-12-19  
**Current phase:** Phase 2 — identity, institution and authorization foundation.

## Completed implementation
- React/TypeScript/Vite shell, routing, responsive navigation, synthetic preview, theme toggle and keyboard search.
- Supabase browser client uses PKCE and tab-scoped session storage. The service-role key is never shipped to the browser.
- Invitation-only sign-in configuration, membership loading, institution context and sign-out.
- Owner/admin TOTP enrollment and challenge gate. Database role predicates require JWT AAL2 for privileged roles.
- PostgreSQL tenant foundation: profiles, institutions, memberships and audit events, with row-level security.
- Restricted institution bootstrap using trusted `app_metadata` and AAL2. Clients cannot assign the owner role.
- CI checks TypeScript, lint, unit tests, production build, local Supabase migrations and pgTAP RLS tests.

## Phase 2 security-gate hardening
- Fixed the invitation Edge Function's undefined bearer-token variable. Auth validates the token with Supabase before its AAL2 claim is inspected.
- Bounded invitation request size, validated UUID/email/role input and made membership/institution lookup errors fail closed.
- Replaced the non-atomic invitation count check with an atomic database-backed per-actor/institution hourly limit.
- New memberships stay `invited` until Supabase Auth confirms the invitee's email; a database trigger then activates them.
- Restricted profile updates to the `display_name` column.
- Added pgTAP coverage for invitation activation and rate-limit boundaries.
- Added a manually dispatched, main-branch-only database deployment workflow. It previews changes by default and applies them only when explicitly selected.

## Verification status
- Before this branch, CI run [#20](https://github.com/Imhamza86/Attendly-Web/actions/runs/50489760448) passed both jobs on commit `d97aea4a8a6e2028d85de8a42af5416db70831bd`.
- Pull request [#1](https://github.com/Imhamza86/Attendly-Web/pull/1) was merged as commit `16f6bf807272225ac54b2eb24385c793a489d003` after CI run [#27](https://github.com/Imhamza86/Attendly-Web/actions/runs/50495562216) passed both jobs: frontend quality checks and Supabase migrations/RLS tests.
- No hosted migration has been run. The hosted development project requires GitHub Actions repository secret `SUPABASE_ACCESS_TOKEN`, secret `SUPABASE_DB_PASSWORD`, and variable `SUPABASE_PROJECT_REF`.
- The migration workflow defaults to dry-run. Review its output, then explicitly select `apply_migrations=true` to alter the hosted database.
- The invitation Edge Function is not deployed. Set its runtime secrets, especially `APP_ORIGIN`, before deployment and perform live Auth/MFA/invitation tests.
- Hosted Auth redirect URLs, email sender/domain configuration, institutional role-policy approval, backup/recovery checks and live security testing remain open.

## Safety boundary
Local implementation and CI are not a production security certification. Do not use real student data until hosted RLS, MFA, invitation lifecycle, audit access, privacy obligations, backups and operational controls have been verified. No production-ready or OWASP ASVS conformance claim is made.
