-- Preserve the human actor in audit events when trusted Edge Functions write with service_role.
alter table public.rfid_credentials
  add column if not exists modified_by uuid references auth.users(id) on delete set null;

create or replace function public.audit_core_record_change()
returns trigger
language plpgsql security definer
set search_path = public, auth, pg_temp
as $func$
declare
  record_institution uuid;
  record_id uuid;
  record_kind text := tg_table_name;
  action_name text;
  actor_id uuid := auth.uid();
begin
  if tg_op = 'DELETE' then
    record_institution := old.institution_id;
    record_id := old.id;
    if actor_id is null and tg_table_name = 'rfid_credentials' then
      actor_id := coalesce(old.modified_by, old.created_by);
    end if;
  else
    record_institution := new.institution_id;
    record_id := new.id;
    if actor_id is null and tg_table_name = 'rfid_credentials' then
      actor_id := coalesce(new.modified_by, new.created_by);
    end if;
  end if;
  action_name := lower(record_kind) || '.' || lower(tg_op);
  insert into public.audit_events (
    institution_id, actor_user_id, action, resource_type, resource_id, outcome, metadata
  ) values (
    record_institution, actor_id, action_name, record_kind, record_id, 'success', '{}'::jsonb
  );
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$func$;

revoke all on function public.audit_core_record_change() from public, anon, authenticated;
