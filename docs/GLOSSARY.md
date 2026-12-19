# Attendly glossary

- **Attendance event:** An accepted, server-recorded IN or OUT event.
- **Attendance date:** Institution-local calendar date derived server-side from event time and institution timezone.
- **Adjustment:** A separate audited correction record; it does not erase the original scan event.
- **Device credential:** A unique revocable machine credential assigned to one RFID reader.
- **Device ID:** Public identifier for a registered reader; not a secret.
- **Idempotency:** Repeating the same request ID returns the original result without creating a duplicate mutation.
- **Institution:** Tenant boundary for users, students, classes, devices and attendance data.
- **RLS:** PostgreSQL Row Level Security; database policies restricting rows visible or mutable by a database role.
- **RBAC:** Role-based access control, supplemented by resource/class scope.
- **UID fingerprint:** Server-generated keyed HMAC of an RFID card UID; raw UID should not be stored in normal event records.
- **Unconfirmed scan:** A request whose final server outcome is unknown to the reader; it is not a successful attendance event until confirmed.
- **Synthetic data:** Fabricated test data clearly labelled as non-real.
- **MFA:** Multi-factor authentication.
- **ASVS:** OWASP Application Security Verification Standard.
- **WCAG:** Web Content Accessibility Guidelines.
