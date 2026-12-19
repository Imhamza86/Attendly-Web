# Existing RFID system and Attendly integration boundary

**Reviewed:** 2026-12-19  
**Existing hardware/backend repository:** [RFID-Smart-Attendance-System](https://github.com/Imhamza86/RFID-Smart-Attendance-System)  
**New web application repository:** [Attendly-Web](https://github.com/Imhamza86/Attendly-Web)

## 1. Why there are two repositories

- `RFID-Smart-Attendance-System` remains the existing academic hardware/backend prototype and its project documentation.
- `Attendly-Web` is the separate, larger Attendly product web application and its architecture/documentation.
- Do not casually merge or overwrite the old project. Preserve its firmware/backend baseline and evidence.
- Shared domain rules must remain consistent across both repositories; changes to attendance policy must be recorded in both places when relevant.

## 2. Existing prototype facts

The existing repository contains:
- React + TypeScript dashboard source under `web/`;
- Apps Script backend modules and a single-file `backend/Standalone.gs` deployment bundle;
- backend and firmware architecture documentation;
- data design and API contract;
- a smoke-test report and live endpoint test plan;
- GitHub Pages workflow.

The Apps Script project has been configured by the owner, created the Students and Attendance Sheets, and passed five local simulated smoke assertions: first scan IN, same Request_ID idempotency, second scan OUT, third scan rejection and unknown card rejection.

**Not demonstrated by those five tests:** deployed Apps Script web app, external HTTPS request, live ESP8266 integration, physical reader/LED/buzzer behaviour, concurrency under simultaneous real requests, or a full security assessment.

The source repository's project-status document may lag later GitHub Pages settings/deployment changes. Verify the current workflow run and published site before using that document as current deployment evidence.

## 3. Security and architecture boundary

The prototype Apps Script contract currently places a shared API key in the JSON request and uses Google Sheets as persistence. This is acceptable only as a controlled prototype baseline with synthetic/test data and strict credential handling. A shared key embedded in ESP8266 firmware can be extracted with physical access, and a public Apps Script web endpoint is reachable by anyone who knows its URL; application-level checks still matter.

Do not copy that prototype shared key, spreadsheet ID, deployment URL or private Script Properties into Attendly's browser app or Git repository.

The production target documented in Attendly is a tenant-aware PostgreSQL system with database-enforced row-level security and a separate device ingest service. The Apps Script backend is not automatically a production-ready backend for the new website.

## 4. Integration strategy

### Stage A — preserve and verify prototype
- Keep current Apps Script source and tests under the old repository.
- Complete its live endpoint and hardware verification only when the owner chooses to continue that work.
- Use synthetic student/card data for tests.
- Do not expose the endpoint URL or shared secret in public GitHub.

### Stage B — establish Attendly contracts
- Use the Attendly API and data model docs as the target contract.
- Keep attendance semantics identical: first IN, second OUT, third rejected, unknown/inactive rejected, same-ID retry idempotent.
- Create a provider adapter so UI features depend on stable domain/API types rather than provider-specific SDK details.

### Stage C — migrate to the approved production store
- Export only approved data from Sheets.
- Validate schema, duplicate cards, student identity, timestamps and timezone.
- Import into a staging database first.
- Reconcile event counts, IN/OUT pairs, rejected cases and sample records.
- Preserve original event IDs and timestamps where possible; record migration provenance.
- Run both systems in controlled comparison mode if needed, but designate only one system as authoritative at a time.
- Switch device endpoint only after the new endpoint passes hardware-in-loop acceptance tests.
- Revoke old device credentials and stop prototype writes after cutover.

## 5. Data reconciliation rules

- Never merge records based only on student name; use institution-approved stable student identifiers.
- Preserve RFID UID as a restricted credential input; create server-side keyed fingerprints in the new platform.
- Do not create missing OUT events during migration.
- Convert timestamps using their recorded source timezone; do not assume UTC if the source stored local wall time.
- Detect duplicate Request_ID, duplicate Event_ID and duplicate student/date/event type.
- Produce a migration report with imported, skipped, conflicting and unresolved counts.
- Keep a rollback export until the institution accepts the migrated dataset.

## 6. Source-of-truth rule

Before production cutover, Apps Script/Sheets remains the prototype source of truth for its own tests. After a formally approved migration and cutover, the Attendly production database becomes authoritative. Do not dual-write silently or let two backends independently determine IN/OUT state.
