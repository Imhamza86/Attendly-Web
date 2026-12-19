# Attendly — Product Requirements

**Status:** Planning baseline · **Version:** 0.1 · **Last reviewed:** 2026-12-19

## 1. Product summary

Attendly is a secure attendance-management platform for educational institutions. It combines an administrative web application, faculty workflows, reporting, device management and an RFID-based attendance capture service. Its purpose is to make attendance records trustworthy, reviewable and operationally useful—not merely to display attractive charts.

**Positioning:** Attendance operations that are clear, accountable and connected to the classroom.

**Primary outcome:** An authorised staff member can understand attendance status, investigate exceptions and manage records; a registered RFID reader can submit a valid scan and receive an authoritative result.

## 2. Product principles

1. **Truth over theatre.** Never present sample data, simulated device status or unverified integrations as live.
2. **Server decides.** Identity, permissions, attendance transitions and audit evidence are enforced by trusted server/database code.
3. **Traceable records.** Accepted events are append-only. Corrections create explicit adjustment records with actor, reason and history.
4. **Graceful failure.** Network loss, device failure and uncertain responses must not silently create false success.
5. **Fast for daily work.** Frequent tasks—today's attendance, student lookup, class filters, exceptions and exports—must be easy to reach.
6. **Accessible by default.** Keyboard, touch, assistive technology, readable contrast and reduced motion are first-class requirements.
7. **Secure without security theatre.** Do not block browser inspection or disable useful browser controls. Protect secrets and data at the server boundary.
8. **Maintainable.** Prefer understandable modules, documented decisions, automated checks and reversible changes.

## 3. Users and roles

- **Institution owner:** owns the workspace, billing/service configuration if ever introduced, security policy and owner transfer.
- **Administrator:** manages students, classes, devices, staff, settings, exports and attendance corrections within assigned institution.
- **Faculty:** sees assigned classes, today's sessions, student rosters and permitted attendance reports; may submit a correction request.
- **Attendance operator (optional scoped role):** monitors readers and daily attendance, with no access to unrelated settings or staff administration.
- **Auditor/read-only (optional):** can inspect authorised reports and audit history without changing records.
- **Student (future scope):** may view their own attendance only after identity verification and privacy requirements are approved.

Roles are not trusted from client-supplied fields. Every protected operation checks authenticated identity, active institution membership, role and resource scope on the server/database.

## 4. Primary journeys

### Administrator
1. Sign in with MFA where required.
2. Review overview and exceptions.
3. Import or create students and assign classes.
4. Register a reader and bind it to an institution/classroom.
5. Monitor device health and recent accepted/rejected scans.
6. Review attendance, correct a genuine mistake through an audited adjustment, and export permitted reports.
7. Manage faculty, roles, settings and security events.

### Faculty
1. Sign in.
2. Select an assigned class/session.
3. Review attendance and missing/late/exception states.
4. Open a student record and inspect permitted history.
5. Submit a correction request or permitted action with a reason.
6. Export only the data allowed by role and institutional policy.

### RFID scan
1. Reader creates a unique request ID and sends device identity, card UID and request authentication over validated TLS.
2. Server verifies device registration, credential, request freshness and replay/idempotency state.
3. Server resolves the card to an active student in the device's institution.
4. Server applies the daily attendance state machine under a transaction/lock.
5. Server records one event or a precise rejection and returns an authoritative response.
6. Reader displays success only after a confirmed recorded response. An uncertain response is not success; retry uses the same request ID.

## 5. Functional scope

### V1 — required platform
- Authentication, sign-out, account recovery and MFA policy.
- Institution/workspace boundary and membership.
- Server-enforced role and resource permissions.
- Overview with date/class filters and clearly labelled data freshness.
- Live attendance/event feed (only when a real event source is connected).
- Student directory, detail, status and RFID credential assignment/revocation.
- Classes/divisions and faculty assignments.
- Attendance history, filters, details, exception handling and audited corrections.
- Reports with explicit date/timezone semantics and safe CSV export.
- Device registry, status, last-seen time, credential rotation/revocation and scan diagnostics.
- Notifications and in-app notification preferences.
- Team management and invitation lifecycle.
- Settings for institution, academic calendar/timezone, attendance rules, appearance, account/security and integrations.
- Search/command palette and keyboard shortcuts with accessible alternatives.
- Audit trail for security-sensitive and data-changing actions.
- Empty, loading, error, offline, permission-denied and success states.

### V1.1 / later
- Scheduled classes, attendance windows and late-arrival rules.
- Student/guardian portal after privacy review.
- Multiple reader models and managed firmware update process.
- Webhooks and approved external integrations.
- Advanced analytics and configurable retention.
- Multi-campus management and SSO if demand justifies complexity.

### Explicitly not V1
- Payroll, fee collection, biometrics, face recognition, geolocation tracking, student messaging/social network, AI-based disciplinary scoring, public student profiles, or automated high-stakes decisions.

## 6. Attendance rules (initial confirmed behaviour)

Institutional timezone defaults to **Asia/Kolkata** and is configurable only by an authorised administrator.

For one student, one institution and one institutional attendance date:
- First valid accepted scan records **IN**.
- Second valid accepted scan records **OUT**.
- Third and later scans are rejected as the daily limit reached.
- Unknown or inactive cards are rejected.
- A missing OUT scan remains missing; do not invent an OUT time.
- Server timestamp and institutional date are authoritative.
- One reader infers IN/OUT from scan order; it does not physically prove entry or exit direction.
- Restarting a reader does not reset daily state.
- A network failure or unconfirmed server response must never display a successful attendance result.
- Duplicate request IDs return the original result and never append another event.
- Concurrent scans must be serialised by a database transaction/lock.

This is a simple two-event policy, not a configurable attendance engine yet. Late/early/absence rules need approved institutional policy before implementation.

## 7. Information architecture

- Overview
- Live Attendance
- Students
  - Directory
  - Student profile
  - RFID credentials
- Classes & Sessions
- Attendance
  - Daily register
  - History
  - Exceptions / adjustments
- Reports
- Devices
  - Device list
  - Device detail / event diagnostics
- Team & Roles
- Notifications
- Settings
  - Institution
  - Academic calendar & timezone
  - Attendance rules
  - Appearance & accessibility
  - Account & security
  - Integrations
  - Data export / retention

Navigation items and actions are permission-aware. Hiding an item is usability, not an authorisation control.

## 8. Product success criteria

- No cross-institution data disclosure in automated authorisation tests.
- Every protected mutation has a server-side permission check and appropriate audit event.
- Duplicate and concurrent RFID requests cannot create duplicate attendance events.
- Dashboard metrics reconcile with the underlying accepted event records.
- Exports respect the caller's scope and log export activity.
- All critical journeys work with keyboard and touch.
- No feature is labelled live unless its backing service has been connected and tested.
- Restore procedure is tested before production use.

## 9. Assumptions and open decisions

- Initial deployment is for one institution but data model supports multiple institutions.
- India is the initial operating region; institutional timezone defaults to Asia/Kolkata.
- No hosting/deployment is authorised yet.
- Existing Google Apps Script + Sheets implementation is a working prototype/smoke-test baseline, not yet accepted as the production multi-tenant platform.
- Proposed production data platform is PostgreSQL with managed authentication and database-enforced row-level security. Supabase is the current candidate, subject to cost, regional availability, backup and operational review.
- Final institution policies, retention period, data controller/contact, legal notices and student/guardian access are not yet supplied.
- Do not invent institution names, student records, performance claims or testimonials. Synthetic data used in development must be clearly labelled.
