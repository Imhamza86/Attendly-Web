# Attendly operations and recovery

**Status:** Future production runbook. No production service is currently configured.

## 1. Environments

Maintain separate development, staging and production projects, credentials, databases and storage. Never point automated tests or local development at production.

- Development: synthetic fixtures only.
- Staging: synthetic or properly anonymised data; production-like policies.
- Production: institution-approved data, restricted operator access, monitoring and backups.

## 2. Configuration and secrets

- Store secrets in the managed provider's secret store or GitHub Actions environment secrets.
- Frontend variables are public by definition; only public project identifiers and publishable keys may be exposed.
- Keep database service-role keys, device token provisioning material, HMAC pepper and external API credentials server-side.
- Rotate credentials after suspected exposure, staff offboarding or device loss.
- Keep an inventory of secret owner, purpose, environment, rotation date and revocation path without recording secret values.

See [ENVIRONMENT.md](ENVIRONMENT.md).

## 3. Monitoring

Before production configure:
- API availability and error rate;
- authentication failures, MFA anomalies and account recovery events;
- denied permission checks and cross-tenant probes;
- device last-seen and scan success/rejection rates;
- repeated credential failures and replay attempts;
- database connection/latency/constraint failures;
- export volume and failed jobs;
- backup completion and storage usage;
- realtime connection health.

Alerts must include request/correlation ID and environment, but not secrets or raw RFID UID/student data.

## 4. Backups and recovery

- Define RPO and RTO with institution owner before launch.
- Verify provider backup schedule, retention, encryption and access permissions.
- Maintain an independent export/backup path where justified.
- Test restoration into an isolated environment before production.
- Record who can restore, approval requirements, integrity checks and post-restore reconciliation.
- A backup dashboard showing “complete” is not enough; restore evidence is required.

## 5. Deployment and migrations

1. Review PR and security changes.
2. Run CI, migrations against disposable database, tests and staging smoke tests.
3. Take/verify a recoverable backup before risky migration.
4. Apply additive/backward-compatible migration where possible.
5. Deploy server functions and web app.
6. Run health checks and key attendance flow.
7. Monitor errors and device ingestion.
8. Roll back code or use forward-fix; database rollback must be planned separately.

Never run destructive schema migrations without data backup, approval and a rehearsed recovery plan.

## 6. Device operations

- Maintain inventory of device code, assigned institution/class, firmware version and credential status.
- Provision individually; never reuse a credential.
- Check last-seen and heartbeat thresholds.
- Lost device: revoke credential immediately, investigate accepted scans, provision replacement.
- Device firmware update: test on one device, validate signature/integrity if OTA, maintain rollback.
- Network failure: report unconfirmed; do not invent attendance. Use approved manual correction workflow if required.

## 7. Support procedures

For a disputed attendance record, collect event/request ID, institution date/time, device code and outcome. Do not ask users to send raw card UID, passwords or device credentials. Verify server event, idempotency record, device status and audit trail. Corrections use the adjustment process.

## 8. Capacity and cost

Track database size, query volume, realtime connections, edge function invocations, storage, backup retention, email/MFA usage and egress. Review free-tier limits before onboarding real users; do not assume free-tier availability or production suitability.
