-- Phase 4: canonical attendance sessions, append-only event history and auditable corrections.

create table if not exists public.attendance_sessions (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete restrict,
  student_id uuid not null,
  class_id uuid not null,
  attendance_date date not null,
  student_number_snapshot text not null,
  student_name_snapshot text not null,
  class_name_snapshot text not null,
  division_snapshot text not null default '',
  check_in_at timestamptz,
  check_out_at timestamptz,
  status text not null default 'not_started' check (status in ('not_started','checked_in','completed')),
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (institution_id, id),
  unique (institution_id, student_id, class_id, attendance_date),
  foreign key (institution_id, student_id) references public.students(institution_id, id) on delete restrict,
  foreign key (institution_id, class_id) references public.classes(institution_id, id) on delete restrict,
  check (
    (status = 'not_started' and check_in_at is null and check_out_at is null)
    or (status = 'checked_in' and check_in_at is not null and check_out_at is null)
    or (status = 'completed' and check_in_at is not null and check_out_at is not null)
  ),
  check (check_out_at is null or check_out_at >= check_in_at)
);
create index if not exists attendance_sessions_class_date_idx
  on public.attendance_sessions(institution_id, class_id, attendance_date, status);
create index if not exists attendance_sessions_student_date_idx
  on public.attendance_sessions(institution_id, student_id, attendance_date desc);

create table if not exists public.attendance_events (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete restrict,
  session_id uuid not null,
  student_id uuid not null,
  class_id uuid not null,
  attendance_date date not null,
  event_type text not null check (event_type in ('IN','OUT')),
  source text not null check (source in ('manual','rfid')),
  occurred_at timestamptz not null,
  received_at timestamptz not null default now(),
  idempotency_key text not null,
  actor_user_id uuid references auth.users(id) on delete set null,
  device_id uuid,
  student_number_snapshot text not null,
  student_name_snapshot text not null,
  class_name_snapshot text not null,
  metadata jsonb not null default '{}'::jsonb,
  unique (institution_id, id),
  unique (institution_id, idempotency_key),
  foreign key (institution_id, session_id) references public.attendance_sessions(institution_id, id) on delete restrict,
  foreign key (institution_id, student_id) references public.students(institution_id, id) on delete restrict,
  foreign key (institution_id, class_id) references public.classes(institution_id, id) on delete restrict,
  check (char_length(idempotency_key) between 8 and 128),
  check (jsonb_typeof(metadata) = 'object')
);
create index if not exists attendance_events_class_date_idx
  on public.attendance_events(institution_id, class_id, attendance_date, occurred_at desc);
create index if not exists attendance_events_student_time_idx
  on public.attendance_events(institution_id, student_id, occurred_at desc);

create table if not exists public.attendance_adjustments (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete restrict,
  session_id uuid not null,
  previous_check_in_at timestamptz not null,
  new_check_in_at timestamptz not null,
  previous_check_out_at timestamptz,
  new_check_out_at timestamptz,
  reason text not null,
  actor_user_id uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  foreign key (institution_id, session_id) references public.attendance_sessions(institution_id, id) on delete restrict,
  check (char_length(btrim(reason)) between 10 and 500),
  check (new_check_out_at is null or new_check_out_at >= new_check_in_at)
);
create index if not exists attendance_adjustments_session_time_idx
  on public.attendance_adjustments(institution_id, session_id, created_at desc);

create or replace function public.has_class_access_on_date(
  _institution_id uuid,
  _class_id uuid,
  _on_date date
)
returns boolean
language sql stable security definer
set search_path = public, auth, pg_temp
as $func$
  select exists (
    select 1
    from public.memberships m
    join public.institutions i on i.id = m.institution_id
    where m.institution_id = _institution_id
      and m.user_id = (select auth.uid())
      and m.status = 'active'
      and i.status = 'active'
      and (
        public.has_institution_role(_institution_id, array['owner','admin'])
        or m.role in ('operator','auditor')
        or (
          m.role = 'faculty'
          and exists (
            select 1 from public.faculty_class_assignments a
            where a.institution_id = _institution_id
              and a.class_id = _class_id
              and a.user_id = m.user_id
              and a.valid_from <= _on_date
              and (a.valid_to is null or a.valid_to >= _on_date)
          )
        )
      )
  );
$func$;
revoke all on function public.has_class_access_on_date(uuid,uuid,date) from public, anon;
grant execute on function public.has_class_access_on_date(uuid,uuid,date) to authenticated;

alter table public.attendance_sessions enable row level security;
alter table public.attendance_events enable row level security;
alter table public.attendance_adjustments enable row level security;
revoke all on public.attendance_sessions, public.attendance_events, public.attendance_adjustments
  from public, anon, authenticated;
grant select on public.attendance_sessions, public.attendance_events, public.attendance_adjustments to authenticated;
grant all on public.attendance_sessions, public.attendance_events, public.attendance_adjustments to service_role;

create policy attendance_sessions_read_scoped on public.attendance_sessions
for select to authenticated
using (public.has_class_access_on_date(institution_id, class_id, attendance_date));
create policy attendance_events_read_scoped on public.attendance_events
for select to authenticated
using (public.has_class_access_on_date(institution_id, class_id, attendance_date));
create policy attendance_adjustments_read_scoped on public.attendance_adjustments
for select to authenticated
using (exists (
  select 1 from public.attendance_sessions s
  where s.institution_id = attendance_adjustments.institution_id
    and s.id = attendance_adjustments.session_id
    and public.has_class_access_on_date(s.institution_id, s.class_id, s.attendance_date)
));

create or replace function public.record_attendance_event(
  _institution_id uuid,
  _student_id uuid,
  _class_id uuid,
  _event_type text,
  _occurred_at timestamptz,
  _idempotency_key text,
  _source text,
  _actor_user_id uuid default null,
  _device_id uuid default null,
  _metadata jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql security definer
set search_path = public, auth, pg_temp
as $func$
declare
  institution_timezone text;
  event_time timestamptz := coalesce(_occurred_at, now());
  local_date date;
  student_row record;
  class_row record;
  session_row public.attendance_sessions%rowtype;
  existing_event public.attendance_events%rowtype;
  new_event_id uuid;
  created_session boolean := false;
  affected_rows integer;
begin
  if _event_type is null or _source is null or _event_type not in ('IN','OUT') or _source not in ('manual','rfid') then
    return jsonb_build_object('status','invalid_request');
  end if;
  if _institution_id is null
     or _student_id is null
     or _class_id is null
     or _idempotency_key is null
     or char_length(_idempotency_key) not between 8 and 128
     or _idempotency_key !~ '^[A-Za-z0-9._:-]+$'
     or (_source = 'manual' and _actor_user_id is null)
     or (_source = 'rfid' and _device_id is null)
     or (_source = 'manual' and _device_id is not null)
     or _metadata is null
     or jsonb_typeof(_metadata) <> 'object' then
    return jsonb_build_object('status','invalid_request');
  end if;
  if event_time < now() - interval '30 days' or event_time > now() + interval '5 minutes' then
    return jsonb_build_object('status','invalid_time');
  end if;

  select timezone into institution_timezone
    from public.institutions where id = _institution_id and status = 'active';
  if not found then return jsonb_build_object('status','institution_unavailable'); end if;
  local_date := (event_time at time zone institution_timezone)::date;

  select id, student_number, full_name, class_id, status into student_row
    from public.students
   where institution_id = _institution_id and id = _student_id
   for share;
  if not found or student_row.status <> 'active' then
    return jsonb_build_object('status','student_unavailable');
  end if;
  if student_row.class_id is distinct from _class_id then
    return jsonb_build_object('status','class_mismatch');
  end if;
  select id, name, division, status into class_row
    from public.classes where institution_id = _institution_id and id = _class_id
   for share;
  if not found or class_row.status <> 'active' then
    return jsonb_build_object('status','class_unavailable');
  end if;

  select * into existing_event from public.attendance_events
   where institution_id = _institution_id and idempotency_key = _idempotency_key;
  if found then
    return jsonb_build_object('status','duplicate','event_id',existing_event.id,'session_id',existing_event.session_id);
  end if;

  if _event_type = 'OUT' then
    select * into session_row from public.attendance_sessions
     where institution_id = _institution_id and student_id = _student_id
       and class_id = _class_id and attendance_date = local_date
     for update;
    if not found or session_row.check_in_at is null then
      return jsonb_build_object('status','conflict','reason','check_in_required');
    end if;
  else
    insert into public.attendance_sessions(
      institution_id,student_id,class_id,attendance_date,
      student_number_snapshot,student_name_snapshot,class_name_snapshot,division_snapshot,
      status,created_by
    ) values (
      _institution_id,_student_id,_class_id,local_date,
      student_row.student_number,student_row.full_name,class_row.name,class_row.division,
      'not_started',_actor_user_id
    ) on conflict (institution_id,student_id,class_id,attendance_date) do nothing;
    get diagnostics affected_rows = row_count;
    created_session := affected_rows = 1;
    select * into session_row from public.attendance_sessions
     where institution_id = _institution_id and student_id = _student_id
       and class_id = _class_id and attendance_date = local_date
     for update;
  end if;

  if _event_type = 'IN' and session_row.check_in_at is not null then
    return jsonb_build_object('status','duplicate','session_id',session_row.id);
  end if;
  if _event_type = 'OUT' and session_row.check_out_at is not null then
    return jsonb_build_object('status','duplicate','session_id',session_row.id);
  end if;
  if _event_type = 'OUT' and event_time < session_row.check_in_at then
    return jsonb_build_object('status','invalid_time');
  end if;

  insert into public.attendance_events(
    institution_id,session_id,student_id,class_id,attendance_date,event_type,source,
    occurred_at,idempotency_key,actor_user_id,device_id,
    student_number_snapshot,student_name_snapshot,class_name_snapshot,metadata
  ) values (
    _institution_id,session_row.id,_student_id,_class_id,local_date,_event_type,_source,
    event_time,_idempotency_key,_actor_user_id,_device_id,
    student_row.student_number,student_row.full_name,class_row.name,_metadata
  ) on conflict (institution_id,idempotency_key) do nothing
  returning id into new_event_id;

  if new_event_id is null then
    if created_session then
      delete from public.attendance_sessions where id = session_row.id and status = 'not_started';
    end if;
    return jsonb_build_object('status','duplicate');
  end if;

  if _event_type = 'IN' then
    update public.attendance_sessions
       set check_in_at = event_time, status = 'checked_in', updated_by = _actor_user_id
     where id = session_row.id;
  else
    update public.attendance_sessions
       set check_out_at = event_time, status = 'completed', updated_by = _actor_user_id
     where id = session_row.id;
  end if;

  return jsonb_build_object('status','accepted','event_id',new_event_id,'session_id',session_row.id,'attendance_date',local_date);
end;
$func$;
revoke all on function public.record_attendance_event(uuid,uuid,uuid,text,timestamptz,text,text,uuid,uuid,jsonb) from public, anon, authenticated;
grant execute on function public.record_attendance_event(uuid,uuid,uuid,text,timestamptz,text,text,uuid,uuid,jsonb) to service_role;

create or replace function public.record_manual_attendance(
  _institution_id uuid,
  _student_id uuid,
  _event_type text,
  _occurred_at timestamptz,
  _idempotency_key text
)
returns jsonb
language plpgsql security definer
set search_path = public, auth, pg_temp
as $func$
declare
  actor_id uuid := auth.uid();
  student_class uuid;
  institution_timezone text;
  event_time timestamptz := coalesce(_occurred_at, now());
  event_date date;
begin
  if actor_id is null then return jsonb_build_object('status','unauthenticated'); end if;
  select class_id into student_class from public.students
   where institution_id = _institution_id and id = _student_id and status = 'active';
  if not found or student_class is null then return jsonb_build_object('status','student_unavailable'); end if;
  select timezone into institution_timezone from public.institutions
   where id = _institution_id and status = 'active';
  if not found then return jsonb_build_object('status','institution_unavailable'); end if;
  event_date := (event_time at time zone institution_timezone)::date;

  if not public.has_institution_role(_institution_id, array['owner','admin']) then
    if not public.has_institution_role(_institution_id, array['faculty'])
       or not public.has_class_access_on_date(_institution_id, student_class, event_date) then
      return jsonb_build_object('status','not_authorised');
    end if;
  end if;

  return public.record_attendance_event(
    _institution_id,_student_id,student_class,_event_type,event_time,_idempotency_key,
    'manual',actor_id,null,'{}'::jsonb
  );
end;
$func$;
revoke all on function public.record_manual_attendance(uuid,uuid,text,timestamptz,text) from public, anon;
grant execute on function public.record_manual_attendance(uuid,uuid,text,timestamptz,text) to authenticated;

create or replace function public.correct_attendance_session(
  _session_id uuid,
  _new_check_in_at timestamptz,
  _new_check_out_at timestamptz,
  _reason text
)
returns jsonb
language plpgsql security definer
set search_path = public, auth, pg_temp
as $func$
declare
  actor_id uuid := auth.uid();
  session_row public.attendance_sessions%rowtype;
  adjustment_id uuid;
  new_status text;
begin
  if actor_id is null then return jsonb_build_object('status','unauthenticated'); end if;
  select * into session_row from public.attendance_sessions where id = _session_id for update;
  if not found then return jsonb_build_object('status','not_found'); end if;
  if not public.has_institution_role(session_row.institution_id, array['owner','admin']) then
    return jsonb_build_object('status','not_authorised');
  end if;
  if _reason is null or char_length(btrim(_reason)) not between 10 and 500
     or _new_check_in_at is null
     or _new_check_in_at < now() - interval '30 days'
     or _new_check_in_at > now() + interval '5 minutes'
     or (_new_check_out_at is not null and (
       _new_check_out_at < _new_check_in_at
       or _new_check_out_at < now() - interval '30 days'
       or _new_check_out_at > now() + interval '5 minutes'
     )) then
    return jsonb_build_object('status','invalid_correction');
  end if;
  new_status := case when _new_check_out_at is null then 'checked_in' else 'completed' end;

  insert into public.attendance_adjustments(
    institution_id,session_id,previous_check_in_at,new_check_in_at,
    previous_check_out_at,new_check_out_at,reason,actor_user_id
  ) values (
    session_row.institution_id,session_row.id,session_row.check_in_at,_new_check_in_at,
    session_row.check_out_at,_new_check_out_at,btrim(_reason),actor_id
  ) returning id into adjustment_id;

  update public.attendance_sessions
     set check_in_at = _new_check_in_at, check_out_at = _new_check_out_at,
         status = new_status, updated_by = actor_id
   where id = session_row.id;

  insert into public.audit_events(
    institution_id,actor_user_id,action,resource_type,resource_id,outcome,metadata
  ) values (
    session_row.institution_id,actor_id,'attendance.correct','attendance_sessions',
    session_row.id,'success',jsonb_build_object('adjustment_id',adjustment_id)
  );
  return jsonb_build_object('status','accepted','adjustment_id',adjustment_id,'session_id',session_row.id);
end;
$func$;
revoke all on function public.correct_attendance_session(uuid,timestamptz,timestamptz,text) from public, anon;
grant execute on function public.correct_attendance_session(uuid,timestamptz,timestamptz,text) to authenticated;

drop trigger if exists attendance_sessions_set_updated_at on public.attendance_sessions;
create trigger attendance_sessions_set_updated_at before update on public.attendance_sessions
for each row execute function public.set_updated_at();

comment on table public.attendance_sessions is 'Canonical daily attendance state, derived from immutable IN/OUT events and separately logged corrections.';
comment on table public.attendance_events is 'Append-only attendance event history with tenant-scoped idempotency keys and source attribution.';
comment on table public.attendance_adjustments is 'Append-only before/after log for administrator corrections to attendance sessions.';

     or (_source = 'manual' and _actor_user_id is null)
     or (_source = 'rfid' and _device_id is null)
     or (_source = 'manual' and _device_id is not null)
     or _metadata is null or jsonb_typeof(_metadata) <> 'object' then
    return jsonb_build_object('status','invalid_request');
  end if;
  if event_time < now() - interval '30 days' or event_time > now() + interval '5 minutes' then
    return jsonb_build_object('status','invalid_time');
  end if;

  select timezone into institution_timezone
    from public.institutions where id = _institution_id and status = 'active';
  if not found then return jsonb_build_object('status','institution_unavailable'); end if;
  local_date := (event_time at time zone institution_timezone)::date;

  select id, student_number, full_name, class_id, status into student_row
    from public.students
   where institution_id = _institution_id and id = _student_id;
  if not found or student_row.status <> 'active' then
    return jsonb_build_object('status','student_unavailable');
  end if;
  if student_row.class_id is distinct from _class_id then
    return jsonb_build_object('status','class_mismatch');
  end if;
  select id, name, division, status into class_row
    from public.classes where institution_id = _institution_id and id = _class_id;
  if not found or class_row.status <> 'active' then
    return jsonb_build_object('status','class_unavailable');
  end if;

  select * into existing_event from public.attendance_events
   where institution_id = _institution_id and idempotency_key = _idempotency_key;
  if found then
    return jsonb_build_object('status','duplicate','event_id',existing_event.id,'session_id',existing_event.session_id);
  end if;

  if _event_type = 'OUT' then
    select * into session_row from public.attendance_sessions
     where institution_id = _institution_id and student_id = _student_id
       and class_id = _class_id and attendance_date = local_date
     for update;
    if not found or session_row.check_in_at is null then
      return jsonb_build_object('status','conflict','reason','check_in_required');
    end if;
  else
    insert into public.attendance_sessions(
      institution_id,student_id,class_id,attendance_date,
      student_number_snapshot,student_name_snapshot,class_name_snapshot,division_snapshot,
      status,created_by
    ) values (
      _institution_id,_student_id,_class_id,local_date,
      student_row.student_number,student_row.full_name,class_row.name,class_row.division,
      'not_started',_actor_user_id
    ) on conflict (institution_id,student_id,class_id,attendance_date) do nothing;
    get diagnostics affected_rows = row_count;
    created_session := affected_rows = 1;
    select * into session_row from public.attendance_sessions
     where institution_id = _institution_id and student_id = _student_id
       and class_id = _class_id and attendance_date = local_date
     for update;
  end if;

  if _event_type = 'IN' and session_row.check_in_at is not null then
    return jsonb_build_object('status','duplicate','session_id',session_row.id);
  end if;
  if _event_type = 'OUT' and session_row.check_out_at is not null then
    return jsonb_build_object('status','duplicate','session_id',session_row.id);
  end if;

  insert into public.attendance_events(
    institution_id,session_id,student_id,class_id,attendance_date,event_type,source,
    occurred_at,idempotency_key,actor_user_id,device_id,
    student_number_snapshot,student_name_snapshot,class_name_snapshot,metadata
  ) values (
    _institution_id,session_row.id,_student_id,_class_id,local_date,_event_type,_source,
    event_time,_idempotency_key,_actor_user_id,_device_id,
    student_row.student_number,student_row.full_name,class_row.name,_metadata
  ) on conflict (institution_id,idempotency_key) do nothing
  returning id into new_event_id;

  if new_event_id is null then
    if created_session then
      delete from public.attendance_sessions where id = session_row.id and status = 'not_started';
    end if;
    return jsonb_build_object('status','duplicate');
  end if;

  if _event_type = 'IN' then
    update public.attendance_sessions
       set check_in_at = event_time, status = 'checked_in', updated_by = _actor_user_id
     where id = session_row.id;
  else
    update public.attendance_sessions
       set check_out_at = event_time, status = 'completed', updated_by = _actor_user_id
     where id = session_row.id;
  end if;

  return jsonb_build_object('status','accepted','event_id',new_event_id,'session_id',session_row.id,'attendance_date',local_date);
end;
$func$;
revoke all on function public.record_attendance_event(uuid,uuid,uuid,text,timestamptz,text,text,uuid,uuid,jsonb) from public, anon, authenticated;
grant execute on function public.record_attendance_event(uuid,uuid,uuid,text,timestamptz,text,text,uuid,uuid,jsonb) to service_role;

create or replace function public.record_manual_attendance(
  _institution_id uuid,
  _student_id uuid,
  _event_type text,
  _occurred_at timestamptz,
  _idempotency_key text
)
returns jsonb
language plpgsql security definer
set search_path = public, auth, pg_temp
as $func$
declare
  actor_id uuid := auth.uid();
  student_class uuid;
  institution_timezone text;
  event_time timestamptz := coalesce(_occurred_at, now());
  event_date date;
begin
  if actor_id is null then return jsonb_build_object('status','unauthenticated'); end if;
  select class_id into student_class from public.students
   where institution_id = _institution_id and id = _student_id and status = 'active';
  if not found or student_class is null then return jsonb_build_object('status','student_unavailable'); end if;
  select timezone into institution_timezone from public.institutions
   where id = _institution_id and status = 'active';
  if not found then return jsonb_build_object('status','institution_unavailable'); end if;
  event_date := (event_time at time zone institution_timezone)::date;

  if not public.has_institution_role(_institution_id, array['owner','admin']) then
    if not public.has_institution_role(_institution_id, array['faculty'])
       or not public.has_class_access_on_date(_institution_id, student_class, event_date) then
      return jsonb_build_object('status','not_authorised');
    end if;
  end if;

  return public.record_attendance_event(
    _institution_id,_student_id,student_class,_event_type,event_time,_idempotency_key,
    'manual',actor_id,null,'{}'::jsonb
  );
end;
$func$;
revoke all on function public.record_manual_attendance(uuid,uuid,text,timestamptz,text) from public, anon;
grant execute on function public.record_manual_attendance(uuid,uuid,text,timestamptz,text) to authenticated;

create or replace function public.correct_attendance_session(
  _session_id uuid,
  _new_check_in_at timestamptz,
  _new_check_out_at timestamptz,
  _reason text
)
returns jsonb
language plpgsql security definer
set search_path = public, auth, pg_temp
as $func$
declare
  actor_id uuid := auth.uid();
  session_row public.attendance_sessions%rowtype;
  adjustment_id uuid;
  new_status text;
begin
  if actor_id is null then return jsonb_build_object('status','unauthenticated'); end if;
  if not public.has_institution_role(
    (select institution_id from public.attendance_sessions where id = _session_id),
    array['owner','admin']
  ) then return jsonb_build_object('status','not_authorised'); end if;
  if _reason is null or char_length(btrim(_reason)) not between 10 and 500
     or _new_check_in_at is null
     or (_new_check_out_at is not null and _new_check_out_at < _new_check_in_at) then
    return jsonb_build_object('status','invalid_correction');
  end if;
  select * into session_row from public.attendance_sessions where id = _session_id for update;
  if not found then return jsonb_build_object('status','not_found'); end if;
  new_status := case when _new_check_out_at is null then 'checked_in' else 'completed' end;

  insert into public.attendance_adjustments(
    institution_id,session_id,previous_check_in_at,new_check_in_at,
    previous_check_out_at,new_check_out_at,reason,actor_user_id
  ) values (
    session_row.institution_id,session_row.id,session_row.check_in_at,_new_check_in_at,
    session_row.check_out_at,_new_check_out_at,btrim(_reason),actor_id
  ) returning id into adjustment_id;

  update public.attendance_sessions
     set check_in_at = _new_check_in_at, check_out_at = _new_check_out_at,
         status = new_status, updated_by = actor_id
   where id = session_row.id;

  insert into public.audit_events(
    institution_id,actor_user_id,action,resource_type,resource_id,outcome,metadata
  ) values (
    session_row.institution_id,actor_id,'attendance.correct','attendance_sessions',
    session_row.id,'success',jsonb_build_object('adjustment_id',adjustment_id)
  );
  return jsonb_build_object('status','accepted','adjustment_id',adjustment_id,'session_id',session_row.id);
end;
$func$;
revoke all on function public.correct_attendance_session(uuid,timestamptz,timestamptz,text) from public, anon;
grant execute on function public.correct_attendance_session(uuid,timestamptz,timestamptz,text) to authenticated;

drop trigger if exists attendance_sessions_set_updated_at on public.attendance_sessions;
create trigger attendance_sessions_set_updated_at before update on public.attendance_sessions
for each row execute function public.set_updated_at();

comment on table public.attendance_sessions is 'Canonical daily attendance state, derived from immutable IN/OUT events and separately logged corrections.';
comment on table public.attendance_events is 'Append-only attendance event history with tenant-scoped idempotency keys and source attribution.';
comment on table public.attendance_adjustments is 'Append-only before/after log for administrator corrections to attendance sessions.';

create or replace function public.prevent_attendance_history_mutation()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $func$
begin
  raise exception 'Attendance history is append-only'
    using errcode = '55000';
end;
$func$;
revoke all on function public.prevent_attendance_history_mutation() from public, anon, authenticated;
drop trigger if exists attendance_events_append_only on public.attendance_events;
create trigger attendance_events_append_only before update or delete on public.attendance_events
for each row execute function public.prevent_attendance_history_mutation();
drop trigger if exists attendance_adjustments_append_only on public.attendance_adjustments;
create trigger attendance_adjustments_append_only before update or delete on public.attendance_adjustments
for each row execute function public.prevent_attendance_history_mutation();
