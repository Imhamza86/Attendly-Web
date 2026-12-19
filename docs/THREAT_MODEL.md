# Attendly threat model

**Method:** Lightweight STRIDE-oriented review; update as architecture and integrations become concrete.

## 1. Assets

- Student identity and class membership.
- Attendance IN/OUT events and correction history.
- Staff identities, sessions, roles and invitations.
- Institution configuration and academic calendar.
- RFID card fingerprints and device credentials.
- Device status and scan diagnostics.
- Reports, exports, audit logs and backups.
- Source code, CI credentials and deployment configuration.

## 2. Trust boundaries

1. Visitor/browser ↔ identity provider.
2. Browser ↔ API/database.
3. RFID reader ↔ device ingest endpoint.
4. Server functions ↔ database and secrets.
5. CI runner ↔ repository/deployment secrets.
6. Operator ↔ production control plane.
7. Third-party component/service ↔ application.

## 3. Adversaries and misuse

- Unauthenticated internet attacker.
- Authenticated low-privilege user attempting privilege escalation or cross-class/tenant access.
- Compromised staff account.
- Malicious or compromised RFID reader.
- Person with physical access to a reader or RFID card.
- Malicious insider with excessive database/admin access.
- Supply-chain compromise of npm dependency or GitHub Action.
- Accidental operator error, leaked export or misconfigured policy.

## 4. Threat register

| Threat | Impact | Required mitigations | Verification |
|---|---|---|---|
| IDOR / cross-tenant access | Student data disclosure or tampering | Tenant-scoped queries, RLS, server authZ, deny-by-default | Cross-tenant negative tests for every resource |
| Role escalation | Admin takeover | Server-owned role changes, restricted owner transfer, MFA, audit | Attempt role mutation as each role |
| Session theft | Account takeover | Secure session settings, MFA, re-auth for sensitive actions, revoke sessions | Session lifecycle and recovery tests |
| SQL injection | Data exfiltration/modification | Parameterised queries, strict input schemas | SAST + injection tests |
| XSS | Session/action abuse | Context encoding, no unsafe HTML, CSP | Stored/reflected/DOM XSS tests |
| CSRF | Unauthorised state change | SameSite cookies, CSRF token/origin checks | Cross-origin mutation tests |
| Exposed service key | Full data compromise | Secret manager only, no client build exposure, secret scanning | Bundle and repository secret scan |
| Device credential theft | Forged scans | Per-device revocable credentials, TLS, rate limit, rotation | Revocation and stolen-token simulation |
| RFID cloning | Impersonated attendance | Document UID limitation; stronger cards if required; anomaly controls | Threat acceptance and card technology test |
| Replay / duplicate scans | Incorrect records | Timestamp freshness, request ID, idempotency, DB uniqueness | Replay and retry tests |
| Concurrent scans | Duplicate/wrong IN/OUT | Transactional lock, unique constraints | Parallel integration test |
| Device offline / timeout | Missing or uncertain attendance | No false success, retry same request ID, diagnostics | Disconnect and delayed-response tests |
| Malicious CSV import | Data corruption / formula injection | Schema validation, size limits, formula-safe exports | Fuzzed import/export tests |
| Export abuse | Bulk privacy breach | Permission scope, re-auth, audit, volume limits, expiring URL | Role matrix and audit verification |
| Dependency compromise | Supply-chain intrusion | Lockfile review, Dependabot, code scanning, pinned CI actions | CI security review |
| Backup compromise/deletion | Irrecoverable loss | Separate access, encryption, retention, restore drills | Restore exercise |
| Insider misuse | Silent data changes | Least privilege, immutable audit, separation of duties | Audit completeness review |
| Denial of service | Service unavailability | Rate limits, quotas, request limits, provider protections | Load/rate-limit test |

## 5. Risk treatment

- **Mitigate:** cross-tenant access, privilege escalation, session compromise, injection, XSS/CSRF, credential exposure, replay, duplicate events, export abuse.
- **Transfer/managed controls:** hosting infrastructure, identity service and database platform security; still review provider configuration and shared-responsibility boundaries.
- **Accept only with written owner approval:** UID-only card cloning risk in a low-assurance classroom prototype; physical extraction of ESP8266 credential; temporary unavailability during network outage.
- **Avoid:** collecting unnecessary personal data, storing raw card UIDs in event logs, unauthenticated admin endpoints, fake live status.

## 6. Abuse cases to test

1. Faculty changes URL/object ID to open another institution's student.
2. Operator calls admin-only endpoint directly without using UI.
3. Removed user reuses an old session.
4. Reader uses a revoked credential.
5. Reader submits same request ID repeatedly.
6. Reader sends old timestamp or replays a captured payload.
7. Two requests for the same student arrive concurrently.
8. Student card is unknown, inactive or mapped to another institution.
9. User requests an export larger or broader than their scope.
10. CSV contains spreadsheet formula payloads.
11. User tries to alter audit events or attendance event rows.
12. Production secret appears in built JS, source maps, logs or Git history.

## 7. Residual risks

No web application can be guaranteed impossible to hack, inspect, clone or disrupt. The goal is to reduce attack likelihood and impact, detect abuse, contain compromise and recover. Risk changes with deployment, provider configuration, device hardware, operator practices and threat evolution. A qualified independent security review is required before production handling of sensitive records.
