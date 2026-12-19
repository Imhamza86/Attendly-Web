-- Ensure already-provisioned databases lose the old table-wide profile UPDATE grant.
revoke update on public.profiles from authenticated;
grant update(display_name) on public.profiles to authenticated;

-- Atomic per-actor, per-institution invitation throttling.
create table if not exists public.invitation_rate_limits (
  institution_id uuid not null references public.institutions(id) on delete cascade,
  actor_user_id uuid not null references auth.users(id) on delete cascade,
  window_started_at timestamptz not null,
  request_count integer not null check (request_count > 0),
  primary key (institution_id, actor_user_id)
);
alter table public.invitation_rate_limits enable row level security;
revoke all on public.invitation_rate_limits from public, anon, authenticated;

create or replace function public.consume_invitation_rate_limit(
  _institution_id uuid, _actor_user_id uuid, _limit integer default 10
) returns boolean
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  current_window timestamptz := date_trunc('hour', now());
  current_count integer;
begin
  if _institution_id is null or _actor_user_id is null or _limit < 1 or _limit > 100 then
    raise exception 'Invalid rate-limit arguments' using errcode = '22023';
  end if;
  insert into public.invitation_rate_limits as limits
    (institution_id, actor_user_id, window_started_at, request_count)
  values (_institution_id, _actor_user_id, current_window, 1)
  on conflict (institution_id, actor_user_id) do update
    set window_started_at = case when limits.window_started_at < current_window then current_window else limits.window_started_at end,
        request_count = case when limits.window_started_at < current_window then 1 else limits.request_count + 1 end
  returning request_count into current_count;
  return current_count <= _limit;
end;
$$;
revoke all on function public.consume_invitation_rate_limit(uuid, uuid, integer) from public, anon, authenticated;
grant execute on function public.consume_invitation_rate_limit(uuid, uuid, integer) to service_role;

-- Invited memberships cannot be used until Supabase Auth confirms the email.
create or replace function public.activate_verified_invited_memberships()
returns trigger language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if new.email_confirmed_at is not null
     and (old.email_confirmed_at is null or old.email_confirmed_at is distinct from new.email_confirmed_at) then
    update public.memberships set status = 'active'
     where user_id = new.id and status = 'invited';
  end if;
  return new;
end;
$$;
revoke all on function public.activate_verified_invited_memberships() from public, anon, authenticated;
drop trigger if exists on_auth_user_email_verified_activate_membership on auth.users;
create trigger on_auth_user_email_verified_activate_membership
after update of email_confirmed_at on auth.users
for each row execute function public.activate_verified_invited_memberships();
