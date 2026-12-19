# ADR 0001 — Proposed platform architecture

- **Status:** Proposed; approval and provider provisioning pending.
- **Date:** 2026-12-19
- **Decision owners:** Project owner and implementation maintainer.

## Context

Attendly needs a multi-user attendance workspace, role-based access, student and class records, high-integrity attendance events, device ingestion, auditability, reports and recovery. The existing Apps Script + Google Sheets prototype has passed a local simulated smoke test, but it is not yet a production-grade multi-tenant platform and the live endpoint/hardware path has not been verified.

## Decision

Adopt a React + TypeScript web client and use PostgreSQL as the authoritative data store, with managed authentication, database-enforced row-level security and server-side functions for privileged workflows. Supabase is the leading managed candidate, not yet a binding purchase or deployment decision.

Use a separate machine-authenticated device endpoint for RFID scans. The endpoint performs an atomic attendance state transition and writes an append-only event. Do not let the browser or firmware independently decide authoritative attendance state.

## Consequences

**Benefits**
- Relational integrity, transactional scan processing and queryable reporting.
- Tenant isolation can be enforced at the database boundary.
- Managed identity/MFA reduces custom security surface.
- Server functions provide a controlled place for device credentials and privileged mutations.

**Costs / risks**
- Provider limits, pricing, data-region selection and operational dependencies must be reviewed.
- RLS policies and privileged functions require careful tests and code review.
- Device authentication and secure provisioning remain firmware/operations responsibilities.
- Migration from Apps Script/Sheets requires reconciliation and data validation.

## Alternatives considered

1. Continue Apps Script + Sheets: retain for prototype only; not preferred for production.
2. Self-host custom API and Postgres: more control but larger maintenance/security burden.
3. Use a document database: less natural for relational attendance constraints and transactional event transitions.

## Revisit when

- Actual expected user/device volume is measured.
- Hosting budget and data residency are approved.
- Provider pricing/limits are known.
- A real hardware test demonstrates protocol constraints.
- Institutional legal/privacy requirements are clarified.
