# Attendly requirements traceability

This matrix connects the agreed product outcomes to the design, implementation areas and verification evidence. Update the implementation/test references as code is added.

| Requirement | Primary specification | Implementation area (planned) | Required verification |
|---|---|---|---|
| Institution isolation | PRODUCT, ARCHITECTURE, SECURITY | API policies, database RLS | Cross-tenant negative tests |
| Role and class scope | PERMISSIONS, SECURITY | Auth/session, policy functions | Role matrix + IDOR tests |
| Student management | PRODUCT, DATA_MODEL, UX_SPEC | Students feature + migrations | CRUD, validation, import tests |
| RFID credential lifecycle | DATA_MODEL, RFID_PROTOCOL | Devices/credentials + device API | Provision, rotate, revoke |
| First scan = IN | PRODUCT, DATA_MODEL, API_CONTRACT | Atomic scan function | Integration test |
| Second scan = OUT | PRODUCT, DATA_MODEL, API_CONTRACT | Atomic scan function | Integration test |
| Third scan rejected | PRODUCT, DATA_MODEL | Atomic scan function | Integration test |
| Unknown/inactive card rejected | PRODUCT, RFID_PROTOCOL | Credential lookup | Negative integration tests |
| Retry does not duplicate | API_CONTRACT, DATA_MODEL | Idempotency table/function | Lost-response replay test |
| Concurrent scans safe | DATA_MODEL, ADR 0003 | Transaction lock + unique constraints | Parallel integration test |
| Missing OUT not fabricated | PRODUCT, DATA_MODEL | Attendance register/report | Data integrity tests |
| Live attendance status honest | UX_SPEC, ARCHITECTURE | Realtime subscription + heartbeat | Disconnect/stale-state test |
| Attendance corrections audited | DATA_MODEL, PERMISSIONS | Adjustment workflow | Maker/checker + audit test |
| Exports scoped and audited | API_CONTRACT, PRIVACY | Export job/function | Role-scope and formula tests |
| Settings persist | PRODUCT, UX_SPEC | Institution/user settings | Persistence and permission tests |
| Keyboard and reduced motion | DESIGN, ACCESSIBILITY | Shared components | Manual keyboard/reduced-motion pass |
| Responsive UI | DESIGN, QA | Layout and page components | 390, 768, 1440px viewports |
| Backup recovery | SECURITY, OPERATIONS | Provider configuration/runbook | Restore rehearsal |
| Incident response | INCIDENT_RESPONSE | Operations ownership | Tabletop exercise |
| Privacy obligations | PRIVACY, REFERENCES | Notices, data lifecycle | Legal review + data inventory |
| Supply-chain hygiene | SECURITY, CONTRIBUTING | GitHub CI/security settings | Secret/dependency/code scans |

## Evidence policy

A requirement is not complete because it appears in documentation or because a UI screen exists. Record a commit, test name/result and environment. Mark unimplemented or unverified requirements as pending.
