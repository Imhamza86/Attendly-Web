-- Phase 6: audited team and institution settings operations.
-- The service-role grants below are narrowly scoped to the deployed invitation and audit flows.

grant select, insert, delete on public.memberships to service_role;
grant select on public.institutions to service_role;
grant insert on public.audit_events to service_role;

-- Human clients may read memberships but must use audited server-side functions for writes.
revoke insert, update on public.memberships from authenticated;
drop policy if exists memberships_insert_admins_no_owner on public.memberships;
drop policy if exists memberships_update_admins_no_owner on public.memberships;

-- Institution settings are changed only through the audited owner RPC.
revoke update(name, timezone) on public.institutions from authenticated;
drop policy if exists institutions_update_admins on public.institutions;

create or replace function public.get_institution_member_directory(_institution_id uuid)
returns table (
  membership_id uuid,
  user_id uuid,
  email text,
  display_name text,
  role text,
  status text,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public, auth, pg_temp
as $func$
begin
  if not public.has_institution_role(_institution_id, array['owner','admin']) then
    raise exception 'Not authorised to view this institution directory' using errcode = '42501';
  end if;

  return query
  select
    m.id,
    m.user_id,
    coalesce(u.email, '')::text,
    coalesce(nullif(p.display_name, ''), '')::text,
    m.role::text,
    m.status::text,
    m.created_at
  from public.memberships m
  join auth.users u on u.id = m.user_id
  left join public.profiles p on p.id = m.user_id
  join public.institutions i on i.id = m.institution_id
  where m.institution_id = _institution_id
    and i.status = 'active'
  order by m.created_at desc, u.email
  limit 200;
end;
$func$;

revoke all on function public.get_institution_member_directory(uuid) from public, anon;
grant execute on function public.get_institution_member_directory(uuid) to authenticated;

create or replace function public.manage_institution_membership(
  _institution_id uuid,
  _membership_id uuid,
  _role text default null,
  _status text default null
)
returns boolean
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $func$
declare
  actor_id uuid := (select auth.uid());
  actor_role text;
  target public.memberships%rowtype;
  next_role text;
  next_status text;
begin
  if actor_id is null or not public.has_institution_role(_institution_id, array['owner','admin']) then
    raise exception 'Not authorised to manage this institution' using errcode = '42501';
  end if;

  select m.role into actor_role
  from public.memberships m
  where m.institution_id = _institution_id
    and m.user_id = actor_id
    and m.status = 'active';

  select m.* into target
  from public.memberships m
  where m.id = _membership_id
    and m.institution_id = _institution_id
  for update;

  if not found then
    raise exception 'Membership not found' using errcode = 'P0002';
  end if;
  if target.role = 'owner' or target.user_id = actor_id then
    raise exception 'Owner and self membership changes are not permitted' using errcode = '42501';
  end if;
  if actor_role = 'admin' and (target.role = 'admin' or _role = 'admin') then
    raise exception 'Only an owner can manage administrator memberships' using errcode = '42501';
  end if;
  if _role is not null and _role not in ('admin','faculty','operator','auditor') then
    raise exception 'Invalid assignable role' using errcode = '22023';
  end if;
  if _status is not null and _status not in ('active','suspended') then
    raise exception 'Invalid membership status transition' using errcode = '22023';
  end if;
  if target.status = 'invited' and _status is not null then
    raise exception 'Invitation status is controlled by email verification' using errcode = '42501';
  end if;
  if _role is null and _status is null then
    raise exception 'No membership changes supplied' using errcode = '22023';
  end if;

  next_role := coalesce(_role, target.role);
  next_status := coalesce(_status, target.status);
  if next_role = target.role and next_status = target.status then
    raise exception 'Membership is already in the requested state' using errcode = '22023';
  end if;

  update public.memberships
  set role = next_role, status = next_status
  where id = _membership_id and institution_id = _institution_id;

  insert into public.audit_events(
    institution_id, actor_user_id, action, resource_type, resource_id, outcome, metadata
  ) values (
    _institution_id, actor_id, 'membership.update', 'membership', _membership_id, 'success',
    jsonb_build_object(
      'old_role', target.role, 'new_role', next_role,
      'old_status', target.status, 'new_status', next_status
    )
  );

  return true;
end;
$func$;

revoke all on function public.manage_institution_membership(uuid,uuid,text,text) from public, anon;
grant execute on function public.manage_institution_membership(uuid,uuid,text,text) to authenticated;

create or replace function public.update_institution_settings(
  _institution_id uuid,
  _name text,
  _timezone text
)
returns boolean
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $func$
declare
  actor_id uuid := (select auth.uid());
  old_institution public.institutions%rowtype;
  clean_name text := btrim(coalesce(_name, ''));
  clean_timezone text := btrim(coalesce(_timezone, ''));
begin
  if actor_id is null or not public.has_institution_role(_institution_id, array['owner']) then
    raise exception 'Only the institution owner can change these settings' using errcode = '42501';
  end if;
  if char_length(clean_name) not between 2 and 120 then
    raise exception 'Invalid institution name' using errcode = '22023';
  end if;
  if not exists(select 1 from pg_timezone_names where name = clean_timezone) then
    raise exception 'Invalid IANA timezone' using errcode = '22023';
  end if;

  select * into old_institution
  from public.institutions
  where id = _institution_id and status = 'active'
  for update;

  if not found then
    raise exception 'Institution not found or inactive' using errcode = 'P0002';
  end if;
  if old_institution.name = clean_name and old_institution.timezone = clean_timezone then
    return true;
  end if;

  update public.institutions
  set name = clean_name, timezone = clean_timezone
  where id = _institution_id;

  insert into public.audit_events(
    institution_id, actor_user_id, action, resource_type, resource_id, outcome, metadata
  ) values (
    _institution_id, actor_id, 'institution.settings.update', 'institution', _institution_id, 'success',
    jsonb_build_object(
      'old_name', old_institution.name, 'new_name', clean_name,
      'old_timezone', old_institution.timezone, 'new_timezone', clean_timezone
    )
  );

  return true;
end;
$func$;

revoke all on function public.update_institution_settings(uuid,text,text) from public, anon;
grant execute on function public.update_institution_settings(uuid,text,text) to authenticated;
