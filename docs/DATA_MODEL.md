# Attendly data model

**Status:** Partially implemented. Phase 2 identity tables and Phase 3 classes, students, faculty assignments and server-only RFID fingerprint tables are represented in migrations. Attendance, devices, adjustments, notifications, imports/exports and calendar/settings remain design targets. Review every RLS policy and constraint before hosted use.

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

### devices
- `id`, `institution_id`, `device_code`, `label`, `class_id` nullable, `status`, `credential_hash`, `credential_version`, `last_seen_at`, `firmware_version`, `created_at`, `revoked_at`.
- Store only a one-way hash of a high-entropy per-device bearer credential. Show the credential only once during provisioning.
- Never store a fleet-wide shared secret in firmware or browser code.
- Rotate/revoke credentials and record actor/time/reason.

### attendance_events
- `id`, `institution_id`, `student_id`, `class_id_snapshot`, `student_number_snapshot`, `student_name_snapshot`, `attendance_date`, `event_type` (`IN` or `OUT`), `server_timestamp`, `device_id`, `request_id`, `created_at`.
- Append-only for ordinary application roles.
- Unique `(institution_id, student_id, attendance_date, event_type)` ensures at most one IN and one OUT per day.
- Unique `(device_id, request_id)` prevents duplicate accepted request processing.
- Use a database function/transaction with a student/day lock to evaluate and insert the next event atomically.

### scan_requests
- `id`, `institution_id`, `device_id`, `request_id`, `received_at`, `result_code`, `result_event_id` nullable, `response_payload` minimal, `expires_at`.
- Unique `(device_id, request_id)`.
- Stores idempotent outcomes, including safe rejections, for a defined retention period. Do not store raw card UID in the response cache.

### attendance_adjustments
- `id`, `institution_id`, `student_id`, `attendance_date`, `target_event_id` nullable, `adjustment_type`, `proposed_value`, `reason`, `requested_by`, `approved_by` nullable, `created_at`, `approved_at` nullable.
- Append-only. Approval policy is separate from request policy; maker/checker separation is preferred for material corrections.
- Never overwrite or delete original scan events to conceal history.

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

For a given institution/student/attendance_date, the canonical accepted state is derived from accepted events:
- no event → next valid scan may create IN;
- IN exists, OUT absent → next valid scan may create OUT;
- IN and OUT exist → reject further scans with `DAILY_LIMIT_REACHED`.

A missing OUT remains missing. Do not infer an OUT from class end time, device reboot or another student's scan.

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
