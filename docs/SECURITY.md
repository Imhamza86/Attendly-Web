# Attendly security standard

**Security posture:** Security-by-design requirements; implementation and independent verification are pending. This document is not a certification or guarantee of invulnerability.

## 1. Security objectives

Protect confidentiality, integrity and availability of student records, attendance events, staff identities, device credentials and institutional operations. A public browser client must be assumed inspectable and modifiable.

Use OWASP ASVS 5.0 as the principal application verification checklist, OWASP Cheat Sheet Series for implementation guidance, and NIST SSDF for secure development lifecycle practices.

## 2. Security invariants

- No secret, service-role key, signing key, device credential or private database connection string in browser bundles, source maps, public assets or Git.
- No security decision depends only on frontend code, route guards, hidden buttons, CORS or obscurity.
- Every API request validates identity, active institution membership, role, resource scope and operation.
- Every exposed database table has explicit grants and row-level security policies; test policies with anon, authenticated, cross-tenant and privileged roles.
- Device credentials are per-device, high entropy, revocable and rotatable.
- Attendance state transitions are atomic and idempotent.
- Sensitive mutations and administrative access are auditable.
- Errors returned to clients are safe and do not expose SQL, stack traces, secrets or internal identifiers.
- Backups are encrypted, access-controlled and restore-tested.
- Production and non-production data/services are separated.

## 3. Identity and sessions

- Require verified email or institution-approved identity onboarding.
- MFA is mandatory for owners and administrators; offer/enforce it for all staff according to institution policy.
- Use managed identity/session primitives; do not implement password storage or custom token signing.
- Use secure, HttpOnly, SameSite cookies where server-side session architecture supports them; never put long-lived session tokens in localStorage.
- Session expiry, refresh, revocation and sign-out behaviour must be tested.
- Protect account recovery, invitation acceptance and email changes against account takeover.
- Apply login, recovery and invitation rate limits.
- Avoid user enumeration in authentication and recovery messages.

## 4. Authorization

- Default deny.
- Roles: owner, admin, faculty, operator, auditor.
- Scope every membership to an institution. Scope faculty to assigned classes.
- Re-check authorization server-side on every read and mutation; use RLS as a second enforcement boundary.
- Protect owner transfer, role elevation, device registration, credential rotation, exports and attendance adjustments with explicit policy and audit logging.
- Prevent insecure direct object references (IDOR): possession of a UUID does not grant access.
- Revoke sessions or re-evaluate membership when a user is removed or role changes.

## 5. Data protection

- TLS for all browser/API/device communication; reject invalid certificates on devices.
- Managed database encryption at rest; use application-level encryption for particularly sensitive secrets where appropriate.
- Minimise student data; do not collect birth dates, addresses, photos or guardian details unless a real requirement is approved.
- Use keyed HMAC fingerprints for RFID UID lookup; raw UID is transient at ingest and must not be logged.
- Redact personal data from telemetry and error reports.
- Restrict exports, audit them, use short-lived private download URLs and expire temporary files.
- Define retention, deletion and backup lifecycle before launch.

## 6. Application and API controls

- Validate syntax and semantics server-side with strict schemas, maximum lengths and allow-lists.
- Use parameterised SQL / safe query builders; never concatenate untrusted SQL.
- Encode output by context; sanitise rich HTML only if rich HTML is genuinely required.
- CSRF protection for cookie-authenticated state changes; CORS allow-list is not authentication.
- Content Security Policy, HSTS, frame restrictions, MIME sniffing protection, Referrer-Policy and Permissions-Policy after deployment topology is known.
- Rate limit login, exports, search, imports, invitation, device ingestion and sensitive admin actions.
- Set request/body/file size limits and timeouts.
- Use secure file upload rules: allow-list types, inspect actual content, generate server filenames, limit size, store privately and scan where feasible.
- Do not expose detailed stack traces or database errors.
- Use idempotency keys on retriable mutations.

## 7. Device security

- Unique credential per reader; no shared fleet credential.
- Provision credential once through an authenticated admin workflow; show once, store hash server-side, rotate/revoke.
- Validate TLS certificate chain on ESP8266; never use insecure TLS mode.
- Include request ID and server-checked timestamp/freshness window; reject replay outside policy.
- Enforce rate limits per device and global.
- Bind device to one institution and optionally one class/location.
- Firmware updates must be authenticated and integrity-checked if OTA is introduced.
- Physical access to ESP8266 flash may expose credentials; treat the device as revocable, not tamper-proof. A secure element or stronger hardware is needed for stronger key protection.
- RC522 UID-only card matching is not proof of card authenticity; evaluate cryptographically authenticated cards if threat model requires it.

## 8. Supply chain and repository

- Protect main branch with pull requests, required checks and restricted direct pushes when GitHub plan/settings permit.
- Enable Dependabot alerts/updates, secret scanning and code scanning where available.
- Pin critical actions/dependencies appropriately; review lockfile changes.
- Generate dependency inventory/SBOM for release where practical.
- Scan for secrets before commits; rotate any accidentally exposed credential immediately.
- Never commit .env files, real student exports, production database dumps or device secrets.
- Review third-party UI components for license, maintenance, dependency tree and accessibility before adoption.

## 9. Monitoring and response

Monitor auth anomalies, failed permission checks, unusual export volume, device credential failures, replay attempts, database errors, backup failures and service availability. Alert thresholds and retention must be configured before production.

Maintain an incident response runbook, revoke compromised sessions/device credentials, preserve evidence, assess affected data, restore from known-good backups and follow applicable notification obligations after legal review.

## 10. Verification targets

- Use OWASP ASVS 5.0 Level 2 as a proposed verification target for this data-bearing business application; tailor and document justified exclusions. This is a target, not a statement of conformance.
- Add automated tests for role matrix, tenant isolation, IDOR, RLS, attendance concurrency, replay/idempotency, input validation, XSS/CSRF, rate limits and export access.
- Commission independent penetration testing before handling real student records at scale.
- Re-test after material auth, database, device protocol or permission changes.

## 11. Security release blockers

Do not launch with real student data if any of these remain:
- public/anonymous access to private tables;
- service-role or device secret in frontend or repository;
- cross-tenant read/write path;
- unverified admin role assignment;
- unaudited attendance correction or export;
- unvalidated device credential or TLS;
- no tested restore path;
- critical/high unresolved security findings without documented risk acceptance.
