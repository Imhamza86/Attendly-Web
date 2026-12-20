# Attendly API contract

**Status:** REST endpoint paths remain proposed. Phase 4 database RPCs are merged and CI-green. Phase 5 device registry and scan ingest are merged in PR #9 and passed PR/main CI; no hosted migration or live service deployment is claimed.

## 1. General rules

- Base path: `/api/v1` for user-facing APIs; device ingest is separately scoped under `/api/v1/device`.
- JSON UTF-8; UTC ISO-8601 timestamps; UUID resource identifiers.
- Authenticated user endpoints use the managed identity session. Device endpoints use a per-device bearer credential over validated TLS.
- Never accept client-supplied `institution_id`, role, authoritative timestamp, event type, student name or attendance date as trusted values. Resolve these server-side.
- Validate request size, content type, schema, types, lengths and semantics.
- Use pagination with bounded page size and stable ordering.
- Mutations that can be retried accept an idempotency key.
- Return safe error objects; do not leak SQL, stack traces, secrets or internal paths.

## 2. Response envelope

Success:
```json
{
  "ok": true,
  "data": {},
  "meta": { "requestId": "uuid", "generatedAt": "2026-12-19T10:30:00Z" }
}
```

Error:
```json
{
  "ok": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "You do not have permission to perform this action."
  },
  "meta": { "requestId": "uuid" }
}
```

Messages are safe for users. Detailed diagnostics belong in redacted server logs keyed by request ID.

## 3. User API surface (planned)

| Method | Path | Purpose | Permission |
|---|---|---|---|
| GET | `/me` | Current profile and active institution membership | Authenticated |
| GET | `/overview` | Scoped metrics and freshness metadata | Role/scope-based |
| GET/POST | `/students` | List/create students | Read scope / admin create |
| GET/PATCH | `/students/{id}` | Student details and permitted edits | Scoped read / admin edit |
| POST | `/students/imports` | Start validated import | Admin |
| GET | `/classes` | List permitted classes | Scoped |
| GET | `/attendance` | Query attendance events/effective register | Scoped |
| POST | `/attendance/adjustments` | Request or approve correction | Role policy |
| GET | `/reports/attendance` | Report data | Scoped |
| POST | `/exports` | Create bounded export job | Scoped + audit |
| GET | `/exports/{id}` | Check export job / obtain short-lived URL | Creator/authorised role |
| GET/POST | `/devices` | List/register devices | Admin |
| GET/PATCH | `/devices/{id}` | Device details/configuration | Admin / operator read |
| POST | `/devices/{id}/rotate-credential` | Rotate device credential | Admin + re-auth |
| POST | `/devices/{id}/revoke` | Revoke device | Admin + audit |
| GET | `/notifications` | User's notifications | Recipient |
| POST | `/notifications/{id}/read` | Mark own notification read | Recipient |
| GET/POST | `/team/invitations` | Manage staff invitations | Admin |
| PATCH | `/team/members/{id}` | Change permitted role/status | Owner/admin policy |
| GET/PATCH | `/settings` | Institution settings | Scoped admin |
| GET | `/audit-events` | Audit history | Owner/admin/auditor scope |

The API may be implemented as server functions rather than a standalone REST server, provided contracts and authorization semantics remain explicit.

## 4. Implemented database RPCs (Phase 4 PR #8)

The current application uses Supabase RPCs for the attendance write paths; the REST paths above remain a future API facade.

- `record_manual_attendance(_institution_id, _student_id, _event_type, _occurred_at, _idempotency_key)`: resolves the student's current class server-side, requires an active institution membership, permits assigned faculty or AAL2 owner/admin, and rejects manual timestamps outside the institution's current local date. The underlying event processor enforces idempotency, event ordering, student/class activity and transaction locking.
- `correct_attendance_session(_session_id, _new_check_in_at, _new_check_out_at, _reason)`: owner/admin AAL2 only; requires an existing checked-in session, a 10–500 character reason, valid time ordering and timestamps on the session's institutional date. It appends a before/after adjustment and audit event.
- `record_attendance_event(...)`: trusted service-role-only processor reserved for device ingestion; authenticated browser roles cannot execute it directly.

RPC result statuses include `accepted`, `duplicate`, `conflict`, `invalid_request`, `invalid_time`, `invalid_correction`, `student_unavailable`, `class_unavailable`, `institution_unavailable` and `not_authorised`. The UI maps these to safe user-facing messages.

## 5. Device management and scan ingest (Phase 5 PR #9)

### Device lifecycle
`POST /functions/v1/manage-device` uses the signed-in administrator's Supabase access token and requires owner/admin membership with AAL2. Supported actions:
- `provision`: register a device code, label and optional class; generate a random 256-bit bearer credential.
- `rotate`: revoke the prior credential and issue a new version.
- `revoke`: disable the device and all active credentials with a required reason.

The plaintext credential is returned exactly once. Only its SHA-256 hash is stored. Device lifecycle actions are database-atomic, audited and limited to 10 operations per actor/institution/hour.

### Reader attendance scan
`POST /functions/v1/attendance-scan` uses a per-device bearer credential (not a human JWT). Request body:
```json
{
  "deviceId": "81000000-0000-4000-8000-000000000001",
  "requestId": "c8c6a50b-2b47-4ad1-9c65-51d07c941ab0",
  "rfidUid": "A1B2C3D4",
  "sentAt": "2026-12-20T10:30:00Z",
  "firmwareVersion": "0.1.0"
}
```
- The device ID must match the authenticated credential; request IDs are UUIDs and are idempotent per device.
- Device timestamp must be timezone-qualified ISO-8601 and within five minutes of server time.
- The raw UID is transient input only. The server computes an institution-scoped HMAC fingerprint and never stores or logs the raw UID.
- Device scan requests are rate-limited to 60/minute by default. Accepted and rejected outcomes are cached; replaying the same request ID returns the original response.
- The database transaction locks the student/day session and determines IN versus OUT atomically. A third scan is rejected. Assigned-class readers reject students from other classes.

Success returns `RECORDED_IN` or `RECORDED_OUT` with event/session IDs. Rejections include `UNKNOWN_CARD`, `INACTIVE_CARD`, `CLASS_MISMATCH`, `CLASS_UNAVAILABLE`, `DAILY_LIMIT_REACHED`, `REQUEST_EXPIRED` and `RATE_LIMITED`.

## 6. Error codes

| Code | Meaning | Device action |
|---|---|---|
| `INVALID_REQUEST` | Malformed or missing field | Do not retry unchanged |
| `UNSUPPORTED_VERSION` | API version unsupported | Stop and surface firmware issue |
| `AUTH_FAILED` | Credential invalid | Stop; operator must provision/rotate |
| `DEVICE_NOT_REGISTERED` | Device unknown/revoked | Stop |
| `UNKNOWN_CARD` | No matching active credential | Reject scan |
| `INACTIVE_CARD` | Credential/student inactive | Reject scan |
| `DAILY_LIMIT_REACHED` | IN and OUT already recorded | Reject further scan |
| `INVALID_ATTENDANCE_STATE` | State invariant failed | Do not retry blindly; alert |
| `RATE_LIMITED` | Device/user rate limit | Retry only after server delay |
| `REQUEST_EXPIRED` | Timestamp outside freshness window | Create new request only after operator/card re-presentation |
| `SERVER_ERROR` | Unexpected failure | Retry same request ID with backoff |
| `RESULT_UNCONFIRMED` | Client cannot determine commit result | Retry same request ID |
| `CONFLICT` | Concurrent/state conflict | Refresh state or retry same ID per server response |

Transport errors and timeouts are not successful outcomes. The device must not show green/success unless it receives a valid accepted response for the same request ID.

## 7. HTTP status mapping

- 200: accepted or idempotently replayed prior result.
- 400: invalid request.
- 401: invalid/missing user/device authentication.
- 403: authenticated but not permitted / revoked device.
- 404: resource not found within caller's scope (avoid cross-tenant existence leaks).
- 409: attendance state/idempotency conflict where a safe response cannot be replayed.
- 413: body too large.
- 429: rate limit with `Retry-After`.
- 5xx: transient server error; device retries same request ID with bounded exponential backoff.

Exact mapping may vary by managed provider; keep stable machine-readable error codes.

## 8. Pagination, filtering and exports

- Maximum page size: proposed 100; enforce server-side.
- Date filters use explicit `from`, `to` institutional dates and institution timezone.
- Reject unbounded queries and excessive date ranges unless role permits.
- Export jobs capture creator, scope, filters, row count and audit event.
- CSV values must be escaped and neutralised against spreadsheet formula injection.
- Download URLs must be private, short-lived and scoped to the export owner/authorised roles.
