# Attendly privacy and data governance

**Status:** Product privacy baseline; institution-specific legal review pending.

## 1. Privacy commitments

- Collect only data needed to operate attendance and administer the institution.
- Tell users what is collected, why, who can access it, how long it is retained and how to request correction/deletion where applicable.
- Keep institution boundaries and role scopes enforceable at the data layer.
- Do not use student attendance data for advertising, profiling or unrelated analytics.
- Do not expose student names, identifiers or attendance publicly.
- Do not put personal data in URLs, analytics events, logs or support screenshots unless strictly necessary and access-controlled.
- Do not invent consent, lawful basis or retention periods. The institution must approve them.

## 2. Data categories

| Category | Examples | Protection |
|---|---|---|
| Account | Staff email, name, role, session metadata | Managed auth, MFA, least privilege |
| Student | Student number, name, class, active status | Tenant RLS, minimal collection, restricted exports |
| Credential | RFID UID fingerprint, issue/revoke metadata | Keyed HMAC, restricted access, no raw UID logs |
| Attendance | Date, IN/OUT server timestamp, device and class snapshot | Append-only event model, audit and retention |
| Device | Device ID, firmware, last-seen, operational errors | Per-device scope, redact secrets |
| Audit | Actor, action, resource, outcome, reason | Append-only, restricted read, no secrets |
| Import/export | Source files and generated reports | Private storage, expiring links, deletion schedule |

## 3. Data subject and institution controls

Before production, the institution must define:
- data controller/owner and contact point;
- purpose and lawful basis for each data category;
- notice shown to students/guardians/staff;
- whether minors' data is involved and what additional requirements apply;
- retention and archival periods;
- correction, access, deletion and grievance workflows;
- processors/subprocessors and cross-border transfer position;
- breach assessment and notification procedure.

## 4. India-specific review

The initial context is India. Before live student data is processed, obtain institution/legal review of the Digital Personal Data Protection Act, 2023 and the rules/notifications in force at launch, plus applicable education-sector and institutional recordkeeping requirements. Do not assume that a generic privacy notice or a checkbox alone satisfies legal obligations. This document is engineering guidance, not legal advice.

## 5. Retention and deletion

No fixed retention period is approved yet. Define and approve periods separately for:
- student records;
- attendance events and adjustments;
- security and audit events;
- device telemetry and rejected scan attempts;
- notifications;
- import source files and export artifacts;
- backups and disaster recovery copies.

Deletion workflows must account for legal holds, academic record obligations, linked attendance history and backup expiry. Where history must be retained, deactivate/archive the student and restrict access rather than deleting event evidence.

## 6. Privacy engineering controls

- Mask student numbers in broad dashboards where full values are unnecessary.
- Restrict raw RFID card assignment/revocation to approved roles.
- Avoid collecting precise location; device-to-class assignment is enough for V1.
- Limit live feed to the user's permitted classes.
- Use synthetic fixtures for development and screenshots.
- Redact personal data from logs and issue reports.
- Use private object storage and short-lived signed URLs for exports.
- Audit bulk exports and privileged searches.
- Provide a documented correction path that preserves original attendance history.
