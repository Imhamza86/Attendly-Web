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
