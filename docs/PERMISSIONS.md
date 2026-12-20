# Attendly role and permission matrix

**Status:** Phase 2 identity and Phase 3 core-record baselines are implemented. Operator student lookup is implemented as a minimal read-only RPC; operators still have no direct student-table read or mutation access. Phase 4 attendance and Phase 5 device lifecycle controls are merged and CI-verified. Hosted Auth/onboarding and live role acceptance remain release gates.

## 1. Rules

- Deny by default.
- Every role is scoped to one institution membership.
- Faculty access is further scoped to assigned classes.
- A user may hold different roles in different institutions; active institution context must be explicit.
- Role names are not trusted from client payloads.
- UI visibility is not an authorization boundary.
- Sensitive actions are audited.
- Owner/admin membership and institution operations require AAL2 in the database authorization helper, not only in the UI.
- Owner transfer and role elevation require strong re-authentication.

## 2. Matrix

Legend: **Yes** = permitted within institution/resource scope; **Scoped** = assigned classes or own resources only; **Request** = can request but not approve; **No** = not permitted.

| Capability | Owner | Admin | Faculty | Operator | Auditor |
|---|---:|---:|---:|---:|---:|
| View overview | Yes | Yes | Scoped | Scoped | Scoped |
| View students | Yes | Yes | Scoped | Minimal lookup RPC only | Scoped |
| Create/edit/archive students | Yes | Yes | No | No | No |
| Create/archive classes and manage faculty assignments | Yes | Yes | No | No | No |
| Assign/revoke RFID card | Yes | Yes | No | No | No |
| View attendance | Yes (AAL2) | Yes (AAL2) | Scoped | Operational minimal | Scoped |
| Record manual IN/OUT | Yes (AAL2) | Yes (AAL2) | Assigned classes only | No | No |
| Manual attendance correction | Yes (AAL2) | Yes (AAL2) | No (request workflow not implemented) | No | No |
| Approve correction | Yes | Yes | No | No | No |
| View reports | Yes | Yes | Scoped | No | Scoped |
| Export attendance | Yes | Yes | Scoped/limited | No | Scoped/approved |
| View device status | Yes (AAL2) | Yes (AAL2) | Assigned classes | Yes | Scoped |
| Register/assign device | Yes (AAL2) | Yes (AAL2) | No | No | No |
| Rotate/revoke device credential | Yes (AAL2) | Yes (AAL2) | No | No | No |
| View device diagnostics | Yes | Yes | Scoped | Yes | Scoped |
| Invite/manage staff | Yes | Yes | No | No | No |
| Change roles | Yes | Admin roles within policy | No | No | No |
| Transfer ownership | Yes, with re-auth | No | No | No | No |
| Change institution/security settings | Yes | Limited | No | No | No |
| View audit events | Yes | Yes | Own relevant events only | No | Yes |
| Change own profile/preferences | Yes | Yes | Yes | Yes | Yes |
| View another institution | No unless separate membership | No unless separate membership | No | No | No |

## 3. Important constraints

- An administrator cannot promote themselves to owner.
- Owner transfer must be explicit, re-authenticated, audited and followed by session/role review.
- Staff invitations use the `invite-member` Edge Function; authenticated clients cannot insert or update memberships directly. Role changes and suspension/reactivation use the audited `manage_institution_membership` RPC.
- The Team directory RPC returns email and minimal profile fields only to an active AAL2 owner/admin in the specified institution. It never exposes cross-institution members.
- Institution name/timezone changes use the owner-only audited `update_institution_settings` RPC; direct authenticated table updates are revoked.
- Faculty queries must enforce assigned class IDs in the database/API, not merely filter in the browser.
- Operators use the `students:lookup` permission and `lookup_students_for_operator` RPC only. It requires an active operator membership in the supplied active institution, accepts a 2–80 character literal substring, returns at most 20 minimal rows (student number, name, class, status), and never grants direct student-table read access. Operators cannot create, edit, archive or manage RFID credentials.
- Faculty assignment management is owner/admin-only and requires AAL2; faculty can read only classes and students covered by active assignments. Operators can search student records only through the minimal lookup RPC.
- Manual attendance is limited server-side to the institution's current local date; faculty must be assigned to the class. Admin/owner writes and corrections require AAL2. The database, not the UI, enforces these boundaries.
- Auditor is read-only; no mutation or export by default unless explicitly granted.
- Export permissions are narrower than ordinary read access where bulk extraction increases risk.
- Removed/suspended members must lose access promptly; test active-session revocation and RLS policy behaviour.
- Background functions and devices use machine identities, not human roles.
- Device provisioning, rotation and revocation require owner/admin AAL2. Operators and auditors are read-only; faculty device visibility is limited to assigned classes. Reader scan authentication uses an individual device credential, never a human role.

## 4. Permission implementation contract

Each protected operation documents:
- authenticated principal type (user/device/system);
- active institution;
- required permission;
- resource scope;
- validation;
- audit event;
- rate limit;
- failure response.

Add negative tests for every matrix row and every tenant-owned resource.
