# Attendly security incident response

**Status:** Prepared runbook; owner contacts and provider-specific steps must be filled before production.

## 1. Severity guide

- **SEV-1 critical:** confirmed cross-institution exposure, administrator takeover, database/service credential compromise, mass attendance tampering or destructive outage.
- **SEV-2 high:** compromised staff account, stolen reader credential, unauthorised export, sustained service disruption or suspected data exfiltration.
- **SEV-3 moderate:** isolated device abuse, repeated suspicious requests or limited integrity issue without confirmed exposure.
- **SEV-4 low:** harmless scan noise, single user error or non-sensitive availability degradation.

## 2. First response

1. Record discovery time, reporter, affected environment and symptoms.
2. Assign incident lead and preserve a private incident timeline.
3. Do not post secrets, student data or exploit details in public GitHub issues.
4. Preserve relevant redacted logs, request IDs, audit events and provider alerts.
5. Assess confidentiality, integrity and availability impact.
6. Contain without destroying evidence.

## 3. Containment playbooks

### Suspected user account compromise
- Disable/suspend account or revoke sessions using provider controls.
- Require credential reset and MFA re-verification.
- Review role changes, exports, student access and attendance adjustments.
- Check for persistence/invitation abuse.

### Device credential compromise
- Revoke affected device credential immediately.
- Disable device if necessary.
- Review scans since last known-good time; flag suspicious events for human review.
- Provision a new credential and verify old token fails.
- Do not delete original event history.

### Exposed server secret
- Revoke/rotate affected key at provider.
- Redeploy dependent functions with new secret.
- Search repository, CI logs, bundles and access logs for exposure/use.
- Assess data access during exposure window.

### Cross-tenant or database exposure
- Restrict affected API/table/function.
- Preserve evidence and stop unsafe queries.
- Identify affected records and users.
- Fix policy and add regression tests before restoring service.

### Data integrity incident
- Freeze unsafe mutation path.
- Preserve original events and audit logs.
- Compare canonical event, idempotency and device logs.
- Correct through audited adjustment; never silently rewrite history.

## 4. Recovery

- Restore from verified backup only after scope and recovery point are understood.
- Validate row counts, constraints, tenant policies and recent attendance reconciliation.
- Rotate credentials where appropriate.
- Re-enable service gradually and monitor.
- Record residual risk and owner acceptance.

## 5. Communication and legal review

Notify institution leadership and privacy/legal contacts according to the approved incident plan. Assess applicable statutory/contractual notification duties and deadlines with qualified counsel. Do not make public claims or notifications based on speculation.

## 6. Post-incident review

Within an agreed period:
- timeline and root cause;
- affected systems/data and impact;
- containment and recovery actions;
- what controls failed or were missing;
- permanent fixes and owners;
- tests added;
- user/institution communication;
- lessons and residual risks.

Do not close an incident solely because the service is online again.
