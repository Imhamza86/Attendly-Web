-- Atomic per-institution, per-administrator RFID credential operation limit.
create table if not exists public.rfid_credential_rate_limits (
  institution_id uuid not null references public.institutions(id) on delete cascade,
  actor_user_id uuid not null references auth.users(id) on delete cascade,
  window_start timestamptz not null,
  request_count integer not null default 0 check (request_count >= 0),
  created_at timestamptz not null default now(),
  primary key (institution_id, actor_user_id, window_start)
);
alter table public.rfid_credential_rate_limits enable row level security;
revoke all on public.rfid_credential_rate_limits from public, anon, authenticated;
grant all on public.rfid_credential_rate_limits to service_role;
create index if not exists rfid_credential_rate_limits_window_idx on public.rfid_credential_rate_limits(window_start);

create or replace function public.consume_rfid_credential_rate_limit(
  _institution_id uuid,
  _actor_user_id uuid,
  _limit integer default 20
)
returns boolean
language plpgsql security definer
set search_path = public, pg_temp
as $func$
declare
  current_window timestamptz := date_trunc('hour', now());
  consumed_count integer;
begin
  if _institution_id is null or _actor_user_id is null or _limit is null or _limit < 1 or _limit > 100 then
    return false;
  end if;
  delete from public.rfid_credential_rate_limits where window_start < current_window - interval '48 hours';
  insert into public.rfid_credential_rate_limits as limits(institution_id, actor_user_id, window_start, request_count)
  values (_institution_id, _actor_user_id, current_window, 1)
  on conflict (institution_id, actor_user_id, window_start)
  do update set request_count = limits.request_count + 1
    where limits.request_count < _limit
  returning request_count into consumed_count;
  return found;
end;
$func$;

revoke all on function public.consume_rfid_credential_rate_limit(uuid,uuid,integer) from public, anon, authenticated;
grant execute on function public.consume_rfid_credential_rate_limit(uuid,uuid,integer) to service_role;

comment on table public.rfid_credential_rate_limits is
  'Service-role-only atomic hourly limits for RFID credential management operations.';
