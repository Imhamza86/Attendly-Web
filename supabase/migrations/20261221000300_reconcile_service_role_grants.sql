-- Reconcile previously applied hosted service-role grants into tracked migration history.
-- These grants are idempotent and intentionally limited to the Edge Function data paths.

grant select on public.audit_events to service_role;
grant select, insert, update on public.rfid_credentials to service_role;
