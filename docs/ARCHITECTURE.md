# Attendly application architecture

**Status:** Proposed target architecture · No production environment is configured.

## 1. Context

Attendly has three trust zones:
1. Browser application (untrusted client).
2. Managed identity/API/database platform (trusted enforcement boundary).
3. RFID readers and external integrations (untrusted network clients with individually provisioned credentials).

The browser never receives a database service-role credential, device secret, signing key or other privileged secret.

## 2. Proposed stack

| Layer | Proposed choice | Rationale / boundary |
|---|---|---|
| Web app | React + TypeScript + Vite SPA | Existing project context is React-oriented; dashboard is an authenticated operational app. Re-evaluate framework if SSR/public SEO becomes a product requirement. |
| Routing | React Router | Explicit page routes and permission-aware navigation. |
| UI | Original Attendly components, semantic CSS tokens | Preserve coherent reference-derived design; avoid unnecessary dependency coupling. |
| Charts | Accessible chart library selected after UI prototype | Every chart has a textual/table alternative. |
| Identity | Supabase Auth candidate | Managed identity lifecycle, MFA and session handling. |
| Database | PostgreSQL via Supabase candidate | Relational constraints, transactions, row-level security and reporting. |
| Server logic | Supabase Edge Functions and PostgreSQL functions | Privileged mutations and device API; secrets stay server-side. |
| Realtime | Database change stream only where needed | Live feed must be backed by a real subscription and show connection/freshness state. |
| Device | ESP8266/NodeMCU + RC522 prototype | Per-device credential, validated TLS, retry/idempotency and revocation. |
| CI | GitHub Actions | Build, lint, typecheck, tests, dependency/security checks. |

The final stack is a decision proposal, not a claim that Supabase or hosting has been provisioned. Compare costs, India-region latency/data residency, backups, access controls and service limits before choosing a production plan.

## 3. Logical architecture

```mermaid
flowchart LR
  B[Browser: React app] -->|User session token| AUTH[Managed Auth]
  B -->|Scoped requests| API[Server functions / API]
  API --> DB[(PostgreSQL)]
  API --> AUDIT[Audit events]
  DEVICE[RFID reader] -->|TLS + device credential + request ID| DEVICEAPI[Device ingest endpoint]
  DEVICEAPI --> DB
  DB -->|RLS-scoped reads / authorised realtime| B
  OPS[CI and operators] --> MON[Monitoring and alerting]
  DB --> BACKUP[Encrypted backups / restore]
```

## 4. Trust boundaries and invariants

- The browser is fully inspectable and user-controlled. Treat all input and client state as untrusted.
- Every data query is scoped to the authenticated user's active institution membership.
- Database RLS and server-side authorization are complementary. Do not rely only on hiding UI controls.
- Privileged server credentials are never bundled into frontend environment variables.
- Device ingestion is a separate machine-authenticated endpoint; it does not impersonate a faculty/admin user.
- Attendance transitions happen atomically in the database, not in browser state or firmware.
- Audit events are written server-side for protected mutations.
- Realtime subscriptions use the same tenant and row-level access boundaries as ordinary reads.
- Backups are not considered valid until a restore has been rehearsed.

## 5. Proposed repository structure

```text
/
  PRODUCT.md
  DESIGN.md
  docs/
  src/
    app/                 # app bootstrap, providers, route tree
    components/          # shared, accessible UI primitives
    features/
      overview/
      attendance/
      students/
      classes/
      devices/
      reports/
      team/
      settings/
      notifications/
    lib/                 # API client, validation, date/time, permissions
    styles/              # tokens, themes, global styles
    types/
  supabase/
    migrations/
    functions/
      attendance-scan/
      admin-operations/
    tests/
  public/
  tests/
    e2e/
    fixtures/
  .github/workflows/
```

This is a target layout. Create folders as features are implemented; do not create empty scaffolding merely to make the tree look complete.

## 6. Application boundaries

### Browser
- Renders UI, client-side validation for feedback, route handling and accessible interactions.
- Calls authenticated APIs using supported session handling.
- Does not determine roles, attendance event type, timestamps, daily limit or tenant scope.
- Does not store device secrets or privileged API keys.

### Server/API
- Verifies session or device credentials.
- Applies authorization and schema validation.
- Implements rate limits, idempotency, business rules and safe error mapping.
- Writes audit events for sensitive mutations.
- Returns only the fields required for the requested task.

### Database
- Enforces foreign keys, uniqueness, check constraints, tenant scope and atomic attendance transitions.
- RLS is enabled on every exposed table.
- Append-only event records are protected from ordinary update/delete paths.
- Reports are based on canonical event records or tested views.

## 7. Deployment topology (future)

- Separate development, staging and production projects/environments.
- Production database must not be used for local development or automated tests.
- HTTPS only; managed secrets; restricted database access; backups and monitoring enabled.
- Production release requires migration review, backup verification and rollback plan.
- Hosting provider and domain are intentionally undecided until budget and service selection are approved.

## 8. Alternatives and trade-offs

- **Apps Script + Sheets:** useful prototype and classroom demonstration; not selected as the long-term multi-tenant authorization and high-integrity event store without a separate security review.
- **Supabase/Postgres:** current candidate due to relational model, RLS, Auth and server functions; introduces provider dependency and paid-tier/region considerations.
- **Custom backend:** offers control but creates operational burden (patching, identity, backups, monitoring, incident response). Do not build one just for prestige.
- **SSR framework:** revisit if public pages, SEO, server-rendered routes or server component needs justify it.

## 9. Failure behaviour

- API unavailable: show stale/offline state and last successful refresh; disable mutations that cannot be safely queued.
- Device timeout: reader reports unconfirmed status; retry same request ID.
- Realtime disconnect: show disconnected state and reconnect; never display a fake Live badge.
- Database conflict: return a safe conflict code; do not silently overwrite.
- Auth expired: preserve non-sensitive form draft if safe, reauthenticate, then revalidate permissions.
