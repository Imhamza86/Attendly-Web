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
  if tg_op = 'UPDATE'
     and (to_jsonb(old) - array['last_seen_at','firmware_version','updated_at'])
         = (to_jsonb(new) - array['last_seen_at','firmware_version','updated_at']) then
    return new;
  end if;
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


create table if not exists public.device_scan_requests (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete restrict,
  device_id uuid not null,
  request_id text not null check (request_id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}
  'Tenant-scoped RFID reader registry. Browser roles have read-only access; lifecycle changes use trusted Edge Functions.';
comment on table public.device_credentials is
  'Hashed, versioned, revocable per-device bearer credentials. Plaintext credentials are never stored or returned after provisioning.';
),
  status text not null,
  event_id uuid references public.attendance_events(id) on delete set null,
  session_id uuid references public.attendance_sessions(id) on delete set null,
  response jsonb not null check (jsonb_typeof(response) = 'object'),
  received_at timestamptz not null default now(),
  unique (institution_id, device_id, request_id),
  foreign key (institution_id, device_id) references public.devices(institution_id, id) on delete restrict
);
create index if not exists device_scan_requests_received_idx
  on public.device_scan_requests(institution_id, received_at desc);

create table if not exists public.device_scan_rate_limits (
  device_id uuid not null references public.devices(id) on delete cascade,
  window_start timestamptz not null,
  request_count integer not null default 0 check (request_count >= 0),
  created_at timestamptz not null default now(),
  primary key (device_id, window_start)
);
create index if not exists device_scan_rate_limits_window_idx
  on public.device_scan_rate_limits(window_start);

alter table public.device_scan_requests enable row level security;
alter table public.device_scan_rate_limits enable row level security;
revoke all on public.device_scan_requests, public.device_scan_rate_limits from public, anon, authenticated;
grant all on public.device_scan_requests, public.device_scan_rate_limits to service_role;

create or replace function public.consume_device_scan_rate_limit(
  _device_id uuid,
  _limit integer default 60
)
returns boolean
language plpgsql security definer
set search_path = public, pg_temp
as $func$
declare
  current_window timestamptz := date_trunc('minute', now());
  consumed_count integer;
begin
  if _device_id is null or _limit is null or _limit < 1 or _limit > 300 then return false; end if;
  delete from public.device_scan_rate_limits where window_start < current_window - interval '2 hours';
  insert into public.device_scan_rate_limits as limits(device_id,window_start,request_count)
  values (_device_id,current_window,1)
  on conflict (device_id,window_start)
  do update set request_count = limits.request_count + 1
    where limits.request_count < _limit
  returning request_count into consumed_count;
  return found;
end;
$func$;
revoke all on function public.consume_device_scan_rate_limit(uuid,integer) from public, anon, authenticated;
grant execute on function public.consume_device_scan_rate_limit(uuid,integer) to service_role;

create or replace function public.record_device_scan(
  _institution_id uuid,
  _device_id uuid,
  _request_id text,
  _credential_id uuid,
  _student_id uuid,
  _occurred_at timestamptz,
  _firmware_version text default null
)
returns jsonb
language plpgsql security definer
set search_path = public, auth, pg_temp
as $func$
declare
  device_row public.devices%rowtype;
  credential_student_id uuid;
  student_row record;
  class_row record;
  institution_timezone text;
  event_time timestamptz := coalesce(_occurred_at, now());
  local_date date;
  session_row public.attendance_sessions%rowtype;
  event_type text;
  event_result jsonb;
  response_body jsonb;
  event_id_value uuid;
  session_id_value uuid;
begin
  if _institution_id is null or _device_id is null
     or _request_id is null
     or _request_id !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}
  'Tenant-scoped RFID reader registry. Browser roles have read-only access; lifecycle changes use trusted Edge Functions.';
comment on table public.device_credentials is
  'Hashed, versioned, revocable per-device bearer credentials. Plaintext credentials are never stored or returned after provisioning.';

     or (_firmware_version is not null and char_length(_firmware_version) > 40) then
    return jsonb_build_object('status','invalid_request');
  end if;

  perform pg_advisory_xact_lock(hashtextextended(_device_id::text || ':' || _request_id, 0));
  select response into response_body from public.device_scan_requests
   where institution_id = _institution_id and device_id = _device_id and request_id = _request_id;
  if found then return response_body; end if;

  select * into device_row from public.devices
   where institution_id = _institution_id and id = _device_id and status = 'active'
   for update;
  if not found then return jsonb_build_object('status','device_unavailable'); end if;
  select timezone into institution_timezone from public.institutions
   where id = _institution_id and status = 'active';
  if not found then return jsonb_build_object('status','institution_unavailable'); end if;

  update public.devices
     set last_seen_at = now(),
         firmware_version = coalesce(_firmware_version, firmware_version)
   where institution_id = _institution_id and id = _device_id;

  if _credential_id is null or _student_id is null then
    response_body := jsonb_build_object('status','unknown_card','server_timestamp',now());
  else
    select student_id into credential_student_id from public.rfid_credentials
     where institution_id = _institution_id and id = _credential_id and status = 'active'
     for share;
    if not found or credential_student_id is distinct from _student_id then
      response_body := jsonb_build_object('status','inactive_card','server_timestamp',now());
    elsif event_time < now() - interval '5 minutes' or event_time > now() + interval '5 minutes' then
      response_body := jsonb_build_object('status','invalid_time','server_timestamp',now());
    else
      select id,student_number,full_name,class_id,status into student_row
        from public.students where institution_id = _institution_id and id = _student_id
       for share;
      if not found or student_row.status <> 'active' then
        response_body := jsonb_build_object('status','inactive_card','server_timestamp',now());
      elsif student_row.class_id is null then
        response_body := jsonb_build_object('status','class_unavailable','server_timestamp',now());
      elsif device_row.class_id is not null and device_row.class_id is distinct from student_row.class_id then
        response_body := jsonb_build_object('status','class_mismatch','server_timestamp',now());
      else
        select id,name,division,status into class_row from public.classes
         where institution_id = _institution_id and id = student_row.class_id
         for share;
        if not found or class_row.status <> 'active' then
          response_body := jsonb_build_object('status','class_unavailable','server_timestamp',now());
        else
          local_date := (event_time at time zone institution_timezone)::date;

          insert into public.attendance_sessions(
            institution_id,student_id,class_id,attendance_date,
            student_number_snapshot,student_name_snapshot,class_name_snapshot,division_snapshot,status
          ) values (
            _institution_id,_student_id,student_row.class_id,local_date,
            student_row.student_number,student_row.full_name,class_row.name,class_row.division,'not_started'
          ) on conflict (institution_id,student_id,class_id,attendance_date) do nothing;

          select * into session_row from public.attendance_sessions
           where institution_id = _institution_id and student_id = _student_id
             and class_id = student_row.class_id and attendance_date = local_date
           for update;

          if session_row.check_in_at is null then
            event_type := 'IN';
          elsif session_row.check_out_at is null then
            event_type := 'OUT';
          else
            event_type := null;
            response_body := jsonb_build_object('status','daily_limit_reached','session_id',session_row.id,'server_timestamp',now());
          end if;

          if event_type is not null then
            event_result := public.record_attendance_event(
              _institution_id,_student_id,student_row.class_id,event_type,event_time,
              _device_id::text || ':' || _request_id,'rfid',null,_device_id,
              jsonb_build_object('firmware_version',_firmware_version)
            );
            response_body := jsonb_build_object(
              'status',event_result->>'status',
              'event_type',event_type,
              'event_id',event_result->>'event_id',
              'session_id',event_result->>'session_id',
              'attendance_date',event_result->>'attendance_date',
              'server_timestamp',now()
            );
          end if;
        end if;
      end if;
    end if;
  end if;

  event_id_value := nullif(response_body->>'event_id','')::uuid;
  session_id_value := nullif(response_body->>'session_id','')::uuid;
  insert into public.device_scan_requests(
    institution_id,device_id,request_id,status,event_id,session_id,response
  ) values (
    _institution_id,_device_id,_request_id,response_body->>'status',event_id_value,session_id_value,response_body
  );
  return response_body;
end;
$func$;
revoke all on function public.record_device_scan(uuid,uuid,text,uuid,uuid,timestamptz,text) from public, anon, authenticated;
grant execute on function public.record_device_scan(uuid,uuid,text,uuid,uuid,timestamptz,text) to service_role;

comment on table public.devices is
  'Tenant-scoped RFID reader registry. Browser roles have read-only access; lifecycle changes use trusted Edge Functions.';
comment on table public.device_credentials is
  'Hashed, versioned, revocable per-device bearer credentials. Plaintext credentials are never stored or returned after provisioning.';
