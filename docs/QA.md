# Attendly quality assurance strategy

**Status:** Test strategy. Phase 4 pgTAP coverage passed in PR/main CI (28 attendance assertions). Phase 5 device registry/scan coverage is merged and passed in PR/main CI: 48 pgTAP assertions plus Deno helper tests. Hosted and hardware-in-loop checks remain unperformed.

## 1. Quality gates

### Static and build
- TypeScript strict checks.
- ESLint and formatting checks.
- Production build.
- Dependency audit and lockfile review.
- Secret scan and static analysis.
- Migration lint/review.

### Unit tests
- Date/time and institutional timezone conversion.
- Attendance state transition rules.
- Validation schemas and error mapping.
- Permission helper logic (as supplementary tests, never the only enforcement).
- CSV formula neutralisation and export formatting.
- Retry/backoff and idempotency client behaviour.

### Database/integration tests
- RLS for anonymous, authenticated, each role, cross-institution and removed membership.
- SQL constraints and transaction functions.
- Phase 4 session state transitions, duplicate/replay handling, current-local-date manual recording, faculty assignment scope, AAL2 admin access, same-session-date corrections, audit attribution and append-only triggers.
- Parallel scan requests for same student/day.
- Same request ID replay returns original result.
- Credential rotation/revocation.
- Phase 5 device lifecycle authorization, one-time token hashing, per-device rate limiting, request replay caching, timestamp freshness, class mismatch and atomic IN/OUT selection.
- Attendance adjustment audit history.
- Export query scoping and audit logging.
- Migration from empty database and upgrade from previous schema.

### End-to-end journeys
1. Admin sign-in, MFA and sign-out.
2. Admin creates class/student and assigns RFID credential.
3. Admin provisions/revokes reader.
4. Faculty sees only assigned classes.
5. RFID first scan records IN; second records OUT; third is rejected.
6. Unknown/inactive card rejected.
7. Response lost after commit; retry same ID returns same result.
8. Concurrent scans cannot create duplicate events.
9. Attendance correction records reason and actor; original event remains.
10. Export is scoped, audited and expires.
11. Removed user loses access; existing session is re-evaluated/revoked.
12. Realtime disconnect changes Live status and stale-state messaging.

## 2. Security tests

- OWASP ASVS 5.0 requirements selected for target Level 2.
- IDOR on every resource identifier.
- Role escalation through API and direct database calls.
- Cross-tenant access to student, class, device, event, report, export and audit resources.
- XSS: reflected, stored and DOM.
- CSRF for cookie-authenticated mutations.
- SQL injection and malformed JSON/schema fuzzing.
- Rate-limit and request-size enforcement.
- Device token replay, revoked token, wrong institution, stale timestamp.
- Secret scan of Git history, built assets, source maps and CI logs.
- File upload content/extension mismatch and CSV formula injection.
- Backup restore and audit tamper resistance.

Only run authorised tests against owned staging environments. No testing against third-party systems without explicit permission.

## 3. Visual and responsive checks

Test every major route at:
- 390×844 mobile;
- 768×1024 tablet;
- 1440×900 desktop;
- 320 CSS px reflow and 200% zoom for accessibility.

Check light/dark theme, long names, large tables, empty/loading/error states, modal overflow, sticky elements, dock safe areas, reduced motion and keyboard focus.

## 4. Data integrity tests

- Dashboard totals reconcile with canonical events.
- IN and OUT are unique per student/institution/date.
- Date derived using institution timezone, including midnight boundaries and daylight-saving timezones if configured.
- No OUT is fabricated.
- Student/class snapshot fields remain stable after roster changes.
- Deactivated students cannot generate new attendance events.
- Adjustments do not mutate original scan event rows.
- Import duplicate handling is deterministic and reportable.

## 5. Definition of done

A feature is complete only when:
- requirements and permission rules are documented;
- implementation and error states are complete;
- unit/integration/E2E tests appropriate to the feature pass;
- responsive and keyboard checks pass;
- no known critical/high security issue remains without explicit risk acceptance;
- docs and migration are updated;
- evidence and limitations are recorded in the delivery report.

## 6. Test reporting template

- Commit/branch:
- Environment:
- Build command/result:
- Lint/typecheck:
- Unit/integration/E2E:
- Security checks:
- Viewports/devices:
- Manual checks:
- Failures and follow-up issues:
- Not tested / why:
- Evidence links:
