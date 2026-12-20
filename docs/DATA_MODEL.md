# Attendly data model

**Status:** Phase 2 identity and Phase 3 core-record tables are implemented. Phase 4 attendance sessions, events, adjustments, RPCs and RLS are merged in PR #8 and passed PR/main CI; none of these migrations has been applied to the hosted project. Phase 5 device registry, hashed credentials, idempotent scan requests and rate limits are merged in PR #9 and passed PR/main CI; hosted deployment and physical hardware validation remain unperformed.

## 1. Data principles

- All institution-owned records carry `institution_id` directly or through a parent relationship that is verified on every query.
- UUID primary keys; UTC timestamps stored as `timestamptz`; institutional dates stored as `date` derived by server logic using the institution's IANA timezone.
- Names and class labels are snapshots on accepted attendance events so historical reports remain interpretable after a roster change.
- RFID UID is a credential identifier, not a secure cryptographic proof. Do not include raw UID in normal attendance event rows, browser responses or logs.
- Attendance scan events are append-only. Corrections are separate append-only adjustment records.
- Foreign keys, unique constraints and transaction-level locking enforce business invariants in addition to application validation.

## 2. Core entities

### institutions
- `id`, `name`, `slug`, `timezone` (default `Asia/Kolkata`), `status`, `created_at`, `updated_at`.
- Timezone must be a valid IANA timezone identifier.

### profiles
- `id` references auth identity, `display_name`, `avatar_path`, `created_at`, `updated_at`.
- Keep authentication secrets in the identity provider, not this table.

### memberships
- `id`, `institution_id`, `user_id`, `role`, `status`, `created_at`, `created_by`.
- Unique active membership per user/institution.
- Role values initially: `owner`, `admin`, `faculty`, `operator`, `auditor`.
- Faculty scope is represented by explicit class assignments, not a broad global faculty flag.

### classes
- `id`, `institution_id`, `name`, `division`, `academic_year`, `status`, `created_at`.
- Unique institution/name/division/academic-year combination as policy requires.

### faculty_class_assignments
- `id`, `institution_id`, `class_id`, `user_id`, `valid_from`, `valid_to`, `created_by`.
- Enforce same-institution membership and prevent overlapping duplicate assignments where appropriate.

### students
- `id`, `institution_id`, `student_number`, `full_name`, `class_id`, `status`, `created_at`, `updated_at`, `archived_at`.
- Student number unique within institution; never use RFID UID as the primary identity.
- Prefer archive/deactivate to destructive deletion once attendance history exists.

### rfid_credentials
- `id`, `institution_id`, `student_id`, `uid_fingerprint`, `status`, `issued_at`, `revoked_at`, `created_by`.
- `uid_fingerprint` is a keyed HMAC generated server-side from the presented UID; the HMAC key is a server secret.
- Unique active fingerprint within institution. Do not expose this field to faculty unless a specific operational need is approved.
- Card UID is cloneable on some card families; a match identifies a registered card, not a cryptographically authenticated human.

### devices (Phase 5 implementation in PR #9)
- `id`, `institution_id`, `device_code`, `label`, nullable `class_id`, `status`, `credential_version`, `firmware_version`, `last_seen_at`, `created_by`, `modified_by`, `revoked_by`, `revocation_reason`, `revoked_at`, `created_at`, `updated_at`.
- Unique `(institution_id, device_code)`; optional class assignment is protected by a same-institution composite foreign key.
- Browser roles have read-only RLS scope: owner/admin AAL2, operator/auditor institution scope, faculty assigned-class scope. Lifecycle writes are trusted Edge Function operations.

### device_credentials (Phase 5 implementation in PR #9)
- `id`, `institution_id`, `device_id`, `credential_version`, `token_hash`, `status`, `created_by`, `created_at`, `revoked_by`, `revoked_at`.
- Store only SHA-256 hashes of random 256-bit per-device bearer credentials. The plaintext token is returned once at provisioning/rotation and is never readable from the database.
- One active credential per device; rotation revokes the old version before inserting the next. Revocation disables all active credentials.

### device_scan_requests and rate limits (Phase 5 implementation in PR #9)
- `device_scan_requests`: institution/device/request UUID, result status, optional attendance event/session IDs, safe response JSON and receive time. Unique per institution/device/request; caches accepted and rejected results without raw UID.
- `device_scan_rate_limits`: per-device minute bucket; scan endpoint limited to 60 requests/minute by default.
- `device_admin_rate_limits`: per-actor/institution hour bucket for device provisioning, rotation and revocation.
- Both rate-limit tables and scan request cache are service-role-only.

### attendance_sessions (Phase 4 implementation in PR #8)
- `id`, `institution_id`, `student_id`, `class_id`, `attendance_date`, immutable student number/name and class/division snapshots, `check_in_at`, `check_out_at`, `status`, `created_by`, `updated_by`, `created_at`, `updated_at`.
- Unique `(institution_id, student_id, class_id, attendance_date)`; composite foreign keys keep student and class in the same institution.
- Status is constrained to `not_started`, `checked_in` or `completed`, with timestamps consistent with the state.
- Browser roles have read-only table grants; state changes go through narrowly scoped security-definer RPCs.

### attendance_events (Phase 4 implementation in PR #8)
- `id`, `institution_id`, `session_id`, `student_id`, `class_id`, `attendance_date`, `event_type` (`IN` or `OUT`), `source` (`manual` or `rfid`), `occurred_at`, `received_at`, `idempotency_key`, `actor_user_id`, `device_id`, student number/name and class snapshots, and allow-listed `metadata`.
- Unique `(institution_id, idempotency_key)`; the canonical session row is locked while the event is accepted, preventing concurrent duplicate IN/OUT transitions.
- Append-only. Authenticated users cannot insert, update or delete rows directly; the trusted event processor is service-role-only.

### attendance_adjustments (Phase 4 implementation in PR #8)
- `id`, `institution_id`, `session_id`, previous/new check-in and check-out timestamps, required `reason`, `actor_user_id`, and `created_at`.
- Append-only before/after history. Only owner/admin AAL2 correction RPC can create an adjustment and update the canonical session; the original event rows remain unchanged.
- Correction timestamps must remain on the session's institutional attendance date.

### scan_requests (planned for Phase 5 device integration)
- `id`, `institution_id`, `device_id`, `request_id`, `received_at`, `result_code`, `result_event_id` nullable, minimal response payload and `expires_at`.
- Intended unique `(device_id, request_id)`; persist idempotent device outcomes with a defined retention period. Do not store raw card UID in the response cache.

### notifications
- `id`, `institution_id`, `recipient_user_id`, `category`, `title`, `body`, `read_at`, `created_at`, `metadata` (allow-listed non-sensitive fields only).

### audit_events
- `id`, `institution_id`, `actor_user_id` nullable for device/system actions, `actor_type`, `action`, `resource_type`, `resource_id`, `occurred_at`, `request_id`, `outcome`, `reason`, `metadata` allow-listed and redacted.
- No passwords, tokens, secrets, raw card UIDs or unnecessary personal data in metadata.
- Append-only for application roles; access limited to authorised auditors/admins.

### institution_settings / academic_calendar
- Explicit institution timezone, attendance policy, academic year, holidays and term dates.
- Settings changes are validated and audited; effective dates are explicit.

### import_jobs / export_jobs
- Track creator, institution, state, counts, validation summary, file reference, completion time and expiry.
- Store uploaded files in private storage with short-lived signed URLs; delete temporary source files per retention policy.

## 3. Relationship overview

```mermaid
erDiagram
  INSTITUTIONS ||--o{ MEMBERSHIPS : has
  INSTITUTIONS ||--o{ CLASSES : has
  INSTITUTIONS ||--o{ STUDENTS : has
  CLASSES ||--o{ STUDENTS : contains
  STUDENTS ||--o{ RFID_CREDENTIALS : assigned
  INSTITUTIONS ||--o{ DEVICES : registers
  STUDENTS ||--o{ ATTENDANCE_EVENTS : generates
  DEVICES ||--o{ ATTENDANCE_EVENTS : records
  DEVICES ||--o{ SCAN_REQUESTS : submits
  STUDENTS ||--o{ ATTENDANCE_ADJUSTMENTS : corrected_by
  INSTITUTIONS ||--o{ AUDIT_EVENTS : records
```

## 4. Attendance state machine

For a given institution/student/class/attendance_date, `attendance_sessions` is the canonical state and accepted events are its immutable history:
- `not_started` → next valid event may create IN;
- `checked_in` → next valid event may create OUT;
- `completed` → reject further IN/OUT events for that session.

Manual attendance is restricted server-side to the institution's current local date. Owner/admin actions require AAL2; faculty must have an active assignment for the class on that date. Corrections require owner/admin AAL2, a reason, and timestamps on the original session date. A missing OUT remains missing; do not infer an OUT from class end time, device reboot or another student's scan.

## 5. Transaction requirements

The scan function must:
1. Authenticate and resolve the device and institution.
2. Validate request shape, freshness and idempotency key.
3. Resolve the card fingerprint to one active credential/student in the same institution.
4. Determine institutional date using the institution timezone on the server.
5. Lock the student/date key (or use an equivalent serializable/unique-constraint strategy).
6. Check accepted events and insert exactly one next event.
7. Persist the idempotent response and audit/operational outcome in the same transaction where possible.
8. Return the same stored result for a retry of the same request ID.

Database constraints are the final guard against concurrent duplicates.

## 6. Data retention and deletion

Retention durations are not yet approved. Define per data category before production: student profiles, attendance events, device telemetry, audit logs, notifications, import/export files and backups. Legal holds and institutional recordkeeping requirements must be considered. Do not implement automatic destructive retention until policy is approved.
