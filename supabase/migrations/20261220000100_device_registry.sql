-- Phase 5: institution-scoped reader registry and revocable per-device credentials.

create table if not exists public.devices (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete restrict,
  device_code text not null,
  label text not null,
  class_id uuid,
  status text not null default 'active' check (status in ('active','revoked')),
  credential_version integer not null default 1 check (credential_version >= 1),
  firmware_version text,
  last_seen_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  modified_by uuid references auth.users(id) on delete set null,
  revoked_by uuid references auth.users(id) on delete set null,
  revocation_reason text,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (institution_id, id),
  unique (institution_id, device_code),
  foreign key (institution_id, class_id) references public.classes(institution_id, id) on delete restrict,
  check (device_code ~ '^[A-Z0-9][A-Z0-9_-]{2,31}$'),
  check (char_length(btrim(label)) between 2 and 100),
  check (firmware_version is null or char_length(firmware_version) <= 40),
  check (revocation_reason is null or char_length(btrim(revocation_reason)) between 10 and 300),
  check (
    (status = 'active' and revoked_at is null and revoked_by is null and revocation_reason is null)
    or (status = 'revoked' and revoked_at is not null)
  )
);
create index if not exists devices_institution_status_idx
  on public.devices(institution_id, status, created_at desc);
create index if not exists devices_class_idx
  on public.devices(institution_id, class_id) where class_id is not null;

create table if not exists public.device_credentials (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete restrict,
  device_id uuid not null,
  credential_version integer not null check (credential_version >= 1),
  token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  status text not null default 'active' check (status in ('active','revoked')),
  created_by uuid references auth.users(id) on delete set null,
  revoked_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  revoked_at timestamptz,
  unique (institution_id, id),
  unique (institution_id, device_id, credential_version),
  foreign key (institution_id, device_id) references public.devices(institution_id, id) on delete restrict,
  check ((status = 'active' and revoked_at is null) or (status = 'revoked' and revoked_at is not null))
);
create unique index if not exists device_credentials_one_active_idx
  on public.device_credentials(institution_id, device_id) where status = 'active';

create table if not exists public.device_admin_rate_limits (
  institution_id uuid not null references public.institutions(id) on delete cascade,
  actor_user_id uuid not null references auth.users(id) on delete cascade,
  window_start timestamptz not null,
  request_count integer not null default 0 check (request_count >= 0),
  created_at timestamptz not null default now(),
  primary key (institution_id, actor_user_id, window_start)
);
create index if not exists device_admin_rate_limits_window_idx
  on public.device_admin_rate_limits(window_start);

alter table public.devices enable row level security;
alter table public.device_credentials enable row level security;
alter table public.device_admin_rate_limits enable row level security;
revoke all on public.devices, public.device_credentials, public.device_admin_rate_limits
  from public, anon, authenticated;
grant select on public.devices to authenticated;
grant all on public.devices, public.device_credentials, public.device_admin_rate_limits to service_role;

create policy devices_read_scoped on public.devices
for select to authenticated
using (
  public.has_institution_role(institution_id, array['owner','admin','operator','auditor'])
  or (
    class_id is not null
    and public.has_class_access_on_date(
      institution_id,
      class_id,
      (select (now() at time zone i.timezone)::date
         from public.institutions i where i.id = devices.institution_id)
    )
  )
);

create or replace function public.audit_device_change()
returns trigger
language plpgsql security definer
set search_path = public, auth, pg_temp
as $func$
declare
  record_institution uuid;
  record_id uuid;
  actor_id uuid := auth.uid();
  device_code_value text;
  action_name text := 'device.' || lower(tg_op);
begin
  if tg_op = 'DELETE' then
    record_institution := old.institution_id;
    record_id := old.id;
    device_code_value := old.device_code;
    actor_id := coalesce(actor_id, old.modified_by, old.created_by);
  else
    record_institution := new.institution_id;
    record_id := new.id;
    device_code_value := new.device_code;
    actor_id := coalesce(actor_id, new.modified_by, new.created_by);
  end if;
  insert into public.audit_events(
    institution_id, actor_user_id, action, resource_type, resource_id, outcome, metadata
  ) values (
    record_institution, actor_id, action_name, 'devices', record_id, 'success',
    jsonb_build_object('device_code', device_code_value)
  );
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$func$;
revoke all on function public.audit_device_change() from public, anon, authenticated;

drop trigger if exists devices_set_updated_at on public.devices;
create trigger devices_set_updated_at before update on public.devices
for each row execute function public.set_updated_at();
drop trigger if exists devices_audit on public.devices;
create trigger devices_audit after insert or update or delete on public.devices
for each row execute function public.audit_device_change();

create or replace function public.consume_device_admin_rate_limit(
  _institution_id uuid,
  _actor_user_id uuid,
  _limit integer default 10
)
returns boolean
language plpgsql security definer
set search_path = public, pg_temp
as $func$
declare
  current_window timestamptz := date_trunc('hour', now());
  consumed_count integer;
begin
  if _institution_id is null or _actor_user_id is null or _limit is null or _limit < 1 or _limit > 50 then
    return false;
  end if;
  delete from public.device_admin_rate_limits where window_start < current_window - interval '48 hours';
  insert into public.device_admin_rate_limits as limits(institution_id, actor_user_id, window_start, request_count)
  values (_institution_id, _actor_user_id, current_window, 1)
  on conflict (institution_id, actor_user_id, window_start)
  do update set request_count = limits.request_count + 1
    where limits.request_count < _limit
  returning request_count into consumed_count;
  return found;
end;
$func$;
revoke all on function public.consume_device_admin_rate_limit(uuid,uuid,integer) from public, anon, authenticated;
grant execute on function public.consume_device_admin_rate_limit(uuid,uuid,integer) to service_role;

create or replace function public.provision_device(
  _institution_id uuid,
  _device_code text,
  _label text,
  _class_id uuid,
  _token_hash text,
  _actor_user_id uuid
)
returns jsonb
language plpgsql security definer
set search_path = public, auth, pg_temp
as $func$
declare
  new_device_id uuid;
begin
  if _institution_id is null or _actor_user_id is null
     or _device_code is null or _device_code !~ '^[A-Z0-9][A-Z0-9_-]{2,31}$'
     or _label is null or char_length(btrim(_label)) not between 2 and 100
     or _token_hash is null or _token_hash !~ '^[0-9a-f]{64}$' then
    return jsonb_build_object('status','invalid_request');
  end if;
  if not exists (
    select 1 from public.memberships m
    join public.institutions i on i.id = m.institution_id
    where m.institution_id = _institution_id and m.user_id = _actor_user_id
      and m.role in ('owner','admin') and m.status = 'active' and i.status = 'active'
  ) then
    return jsonb_build_object('status','not_authorised');
  end if;
  if _class_id is not null and not exists (
    select 1 from public.classes c
    where c.institution_id = _institution_id and c.id = _class_id and c.status = 'active'
  ) then
    return jsonb_build_object('status','class_unavailable');
  end if;

  insert into public.devices(institution_id,device_code,label,class_id,created_by,modified_by)
  values (_institution_id,_device_code,btrim(_label),_class_id,_actor_user_id,_actor_user_id)
  returning id into new_device_id;
  insert into public.device_credentials(institution_id,device_id,credential_version,token_hash,created_by)
  values (_institution_id,new_device_id,1,_token_hash,_actor_user_id);
  insert into public.audit_events(
    institution_id,actor_user_id,action,resource_type,resource_id,outcome,metadata
  ) values (
    _institution_id,_actor_user_id,'device.credential.issue','device_credentials',
    new_device_id,'success',jsonb_build_object('credential_version',1)
  );
  return jsonb_build_object('status','accepted','device_id',new_device_id,'credential_version',1);
exception when unique_violation then
  return jsonb_build_object('status','duplicate');
end;
$func$;
revoke all on function public.provision_device(uuid,text,text,uuid,text,uuid) from public, anon, authenticated;
grant execute on function public.provision_device(uuid,text,text,uuid,text,uuid) to service_role;

create or replace function public.rotate_device_credential(
  _institution_id uuid,
  _device_id uuid,
  _token_hash text,
  _actor_user_id uuid
)
returns jsonb
language plpgsql security definer
set search_path = public, auth, pg_temp
as $func$
declare
  device_row public.devices%rowtype;
  next_version integer;
begin
  if _institution_id is null or _device_id is null or _actor_user_id is null
     or _token_hash is null or _token_hash !~ '^[0-9a-f]{64}$' then
    return jsonb_build_object('status','invalid_request');
  end if;
  if not exists (
    select 1 from public.memberships m
    join public.institutions i on i.id = m.institution_id
    where m.institution_id = _institution_id and m.user_id = _actor_user_id
      and m.role in ('owner','admin') and m.status = 'active' and i.status = 'active'
  ) then
    return jsonb_build_object('status','not_authorised');
  end if;
  select * into device_row from public.devices
   where institution_id = _institution_id and id = _device_id and status = 'active'
   for update;
  if not found then return jsonb_build_object('status','not_found'); end if;
  next_version := device_row.credential_version + 1;
  update public.device_credentials
     set status = 'revoked', revoked_at = now(), revoked_by = _actor_user_id
   where institution_id = _institution_id and device_id = _device_id and status = 'active';
  insert into public.device_credentials(institution_id,device_id,credential_version,token_hash,created_by)
  values (_institution_id,_device_id,next_version,_token_hash,_actor_user_id);
  update public.devices
     set credential_version = next_version, modified_by = _actor_user_id
   where institution_id = _institution_id and id = _device_id;
  insert into public.audit_events(
    institution_id,actor_user_id,action,resource_type,resource_id,outcome,metadata
  ) values (
    _institution_id,_actor_user_id,'device.credential.rotate','device_credentials',
    _device_id,'success',jsonb_build_object('credential_version',next_version)
  );
  return jsonb_build_object('status','accepted','device_id',_device_id,'credential_version',next_version);
exception when unique_violation then
  return jsonb_build_object('status','duplicate');
end;
$func$;
revoke all on function public.rotate_device_credential(uuid,uuid,text,uuid) from public, anon, authenticated;
grant execute on function public.rotate_device_credential(uuid,uuid,text,uuid) to service_role;

create or replace function public.revoke_device(
  _institution_id uuid,
  _device_id uuid,
  _reason text,
  _actor_user_id uuid
)
returns jsonb
language plpgsql security definer
set search_path = public, auth, pg_temp
as $func$
declare
  device_row public.devices%rowtype;
begin
  if _institution_id is null or _device_id is null or _actor_user_id is null
     or _reason is null or char_length(btrim(_reason)) not between 10 and 300 then
    return jsonb_build_object('status','invalid_request');
  end if;
  if not exists (
    select 1 from public.memberships m
    join public.institutions i on i.id = m.institution_id
    where m.institution_id = _institution_id and m.user_id = _actor_user_id
      and m.role in ('owner','admin') and m.status = 'active' and i.status = 'active'
  ) then
    return jsonb_build_object('status','not_authorised');
  end if;
  select * into device_row from public.devices
   where institution_id = _institution_id and id = _device_id and status = 'active'
   for update;
  if not found then return jsonb_build_object('status','not_found'); end if;

  update public.device_credentials
     set status = 'revoked', revoked_at = now(), revoked_by = _actor_user_id
   where institution_id = _institution_id and device_id = _device_id and status = 'active';
  update public.devices
     set status = 'revoked', revoked_at = now(), revoked_by = _actor_user_id,
         revocation_reason = btrim(_reason), modified_by = _actor_user_id
   where institution_id = _institution_id and id = _device_id;
  insert into public.audit_events(
    institution_id,actor_user_id,action,resource_type,resource_id,outcome,metadata
  ) values (
    _institution_id,_actor_user_id,'device.revoke','devices',_device_id,'success',
    jsonb_build_object('reason',btrim(_reason))
  );
  return jsonb_build_object('status','accepted','device_id',_device_id);
end;
$func$;
revoke all on function public.revoke_device(uuid,uuid,text,uuid) from public, anon, authenticated;
grant execute on function public.revoke_device(uuid,uuid,text,uuid) to service_role;

comment on table public.devices is
  'Tenant-scoped RFID reader registry. Browser roles have read-only access; lifecycle changes use trusted Edge Functions.';
comment on table public.device_credentials is
  'Hashed, versioned, revocable per-device bearer credentials. Plaintext credentials are never stored or returned after provisioning.';
