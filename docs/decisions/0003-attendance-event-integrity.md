# ADR 0003 — Append-only attendance events and atomic scan processing

- **Status:** Accepted as domain requirement; database implementation pending
- **Date:** 2026-12-19

## Context

A single RFID reader uses scan order to infer IN then OUT. Network retries, device restarts and concurrent requests must not create duplicate or fabricated attendance events. Corrections must remain auditable.

## Decision

Attendance scans create append-only IN/OUT event rows. A server/database transaction derives the institutional date and next event type, locks the student/day state and inserts one event. Unique constraints enforce at most one IN and one OUT per student/institution/date. Device/request idempotency stores the original response so retries return the same outcome.

Corrections are separate append-only adjustment records with reason and actor; original scan evidence is not silently overwritten or deleted. A missing OUT remains missing.

## Consequences

- Reports derive from canonical events and approved adjustments.
- Device firmware cannot reset or decide authoritative daily state.
- Concurrency and idempotency must be tested at database integration level.
- One reader cannot prove physical entry/exit direction; UI wording must not imply it can.
