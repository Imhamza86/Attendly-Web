# Attendly release readiness checklist

A release is not production-ready until applicable items are checked with evidence. Mark not-applicable items with a reason; do not infer completion.

## Product
- [ ] Scope and acceptance criteria approved.
- [ ] No fabricated live metrics, integrations or testimonials.
- [ ] User-facing copy, empty/error states and support path reviewed.
- [ ] Institution timezone and attendance policy confirmed.

## Engineering
- [ ] Build, lint, typecheck and tests pass.
- [ ] Database migrations reviewed and tested.
- [ ] API contracts and versioning documented.
- [ ] No broken routes, console errors or missing assets.
- [ ] Responsive checks at 390×844, 768×1024 and 1440×900.
- [ ] Back/forward navigation and browser refresh work.
- [ ] No dead controls or misleading live indicators.

## Security
- [ ] ASVS target checklist reviewed.
- [ ] RLS enabled and tested for every exposed table.
- [ ] Role matrix and tenant isolation tests pass.
- [ ] MFA and session revocation verified.
- [ ] No secrets in source, history, build output or logs.
- [ ] Rate limits, input validation and safe error handling tested.
- [ ] Device credentials are per-device, revocable and TLS validated.
- [ ] Security scan findings triaged; critical/high findings resolved or formally accepted.
- [ ] Independent security review scheduled/completed as required.

## Data and privacy
- [ ] Institution data controller and privacy notice approved.
- [ ] Purpose/lawful basis and retention policy approved.
- [ ] Student data minimised and role-scoped.
- [ ] Export/import privacy and audit behaviour tested.
- [ ] Backup/retention/deletion policy approved.

## Operations
- [ ] Monitoring and alerts active.
- [ ] Backup completed and restore rehearsal evidenced.
- [ ] Incident contacts and escalation path populated.
- [ ] Rollback and database recovery plans tested.
- [ ] Provider limits, billing and region reviewed.
- [ ] Domain/TLS/security headers configured.

## Device
- [ ] Hardware wiring and power validated.
- [ ] TLS certificate validation works on device.
- [ ] Credential provision/rotation/revocation tested.
- [ ] IN/OUT, third-scan, unknown-card, inactive-card tests pass.
- [ ] Timeout/retry same request ID tested.
- [ ] Offline and restart behaviour verified.
- [ ] Firmware version and device inventory recorded.

## Release approval
- [ ] Owner approves production release.
- [ ] Release notes and known limitations published.
- [ ] Evidence links and exact test results attached.
- [ ] No unapproved hosting or recurring paid service activated.
