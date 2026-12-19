# Attendly open decisions and dependencies

These are intentionally visible rather than silently assumed. Resolve each before the phase where it becomes a blocker.

| ID | Decision / input | Current proposal | Needed from / when |
|---|---|---|---|
| D-01 | Development backend provider | Supabase development project selected and provisioned (`naueetpouqmhchyepxix`); hosted migrations are still pending. Production provider remains undecided. | Confirm region, cost, limits, backup and privacy before production selection |
| D-02 | Hosting and domain | No provider selected; no deployment authorised | Owner approval before Phase 8 |
| D-03 | Institution identity and branding | Attendly neutral brand; no institution name invented | Owner supplies official name/logo if desired |
| D-04 | User onboarding | Admin invitation + managed auth implemented in code; hosted Auth and email flow not yet verified | Confirm institution email/domain policy before live onboarding |
| D-05 | Role policy | Owner, admin, faculty, operator, auditor; Phase 2/3 RLS baseline implemented | Institution owner approves matrix before live data |
| D-06 | Attendance day rules | First IN, second OUT, third rejected | Confirm with institution before live pilot |
| D-07 | Session/late/absence rules | Not included in initial state machine | Institution policy needed before schedule/absence features |
| D-08 | Academic calendar and holidays | Admin-managed calendar | Academic calendar needed before absence calculations |
| D-09 | Retention and deletion | No duration set | Institution/legal approval before real student data |
| D-10 | Privacy controller and notices | Institution likely determines purpose/means; legal status to confirm | Qualified privacy/legal review before production |
| D-11 | Student ages / guardian handling | Not assumed | Confirm whether minors' data is processed |
| D-12 | RFID card technology | RC522 + MIFARE-compatible cards; UID-only lookup prototype | Confirm card model and required assurance level |
| D-13 | Device pinout and LCD voltage | Proposed pin map only | Inspect exact board and LCD backpack before wiring |
| D-14 | Offline operation | No offline success; same-ID retry only | Revisit only if institution requires offline mode |
| D-15 | Export policy | Admin by default; faculty limited | Approve scope, audit and retention policy |
| D-16 | Notifications | In-app first; email provider undecided | Decide email/SMS only when required |
| D-17 | Student portal | Future scope | Separate identity and privacy design |
| D-18 | UI component library | Original components; selective adoption after review | Evaluate during Phase 1 after package stack exists |
| D-19 | Urbanist font | Use only from a verified licensed source | Verify font licence and self-hosting source before UI build |
| D-20 | Security review | OWASP ASVS 5.0 Level 2 target | Independent review before production use |

## Blockers versus safe assumptions

- Documentation and frontend shell can proceed using reversible assumptions.
- Real user accounts require an approved identity provider and onboarding policy.
- Real student data requires approved privacy/retention policy and tenant security tests.
- Real RFID ingestion requires device credential provisioning, TLS validation and hardware tests.
- Production deployment requires provider selection, budget and explicit owner approval.

| D-21 | Repository visibility and source exposure | Current repository is public; private visibility is preferable if proprietary source or internal plans should not be public, but cannot prevent copying by authorised users | Owner decides before implementation begins |
