# Attendly-Web project status

**Last reviewed:** 2026-12-19  
**Current phase:** Phase 2 — identity, institution and authorization foundation.

## Phase 1
- React/TypeScript/Vite shell, routing, synthetic preview, responsive navigation, theme toggle and keyboard search.
- Latest Phase 1 commit `05b04826d2340613912fff9ae07960a22f277fca` passed [CI run #14](https://github.com/Imhamza86/Attendly-Web/actions/runs/50487608776): TypeScript, lint, unit tests and production build.
- Manual browser/screen-reader viewport checks remain external verification items; no WCAG conformance claim is made.

## Phase 2 — development implementation
- Supabase JS client uses PKCE and tab-scoped session storage; service-role keys never enter the browser.
- Invitation-only email magic-link sign-in; public self-registration disabled in local Supabase configuration.
- Membership loading, institution context switching and sign-out.
- Owner/admin TOTP enrollment and challenge gate; protected database role predicates require JWT AAL2.
- Role/permission matrix and automated unit tests; UI permission checks are advisory, database RLS is authoritative.
- PostgreSQL migration for profiles, institutions, memberships and audit events.
- Tenant RLS, restricted owner bootstrap using trusted app_metadata + AAL2, and no client path to assign owner role.
- Server-side invitation Edge Function validates session, AAL2, institution status, actor role, target role and origin; applies a per-actor/institution invitation rate limit, records audit history and rolls back partial failures.
- Local Supabase configuration and pgTAP tests for profile creation, owner bootstrap, invalid slug, cross-tenant isolation, owner-role escalation and anonymous privilege denial.
- CI runs TypeScript, lint, unit tests, production build, local Supabase migration and pgTAP tests.

## CI verification
- Phase 2 implementation commit `d79a5c63a62241eaa05809b81b1481d6cbe4a16d` passed [CI run #17](https://github.com/Imhamza86/Attendly-Web/actions/runs/50489344055). Both jobs succeeded: quality checks and Supabase migration/RLS tests.

## Phase 2 external gate — not yet production-ready
- No hosted Supabase development project is provisioned or connected; region, cost and legal/data-residency review remain open.
- No production credentials, email sender/domain policy or real invitation delivery has been configured.
- Institution bootstrap requires a platform-operator-set trusted app_metadata claim; no public self-service tenant creation.
- Invitation function has not been deployed or live-tested.
- MFA requires live Auth verification with an authenticator app.
- Institution role matrix and onboarding policy need institutional approval before real accounts/data.
- No real student data, production secrets or paid services have been used.

## Safety boundary
The development identity scaffold is implemented and its automated checks pass. Hosted Auth/email integration, institutional policy approval and live MFA/invitation verification remain prerequisites before production use.
