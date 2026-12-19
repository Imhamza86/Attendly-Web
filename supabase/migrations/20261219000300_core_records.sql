-- Phase 3: institution-scoped academic records and RFID credential lifecycle.
-- Device credentials and raw RFID identifiers remain server-only. No student data is
-- provisioned by this migration; all tables start empty.

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete restrict,
  name text not null,
  division text not null default '',
  academic_year text not null,
  status text not null default 'active' check (status in ('active','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (institution_id, id),
  check (char_length(btrim(name)) between 1 and 120),
  check (char_length(division) <= 40),
  check (academic_year ~ '^[0-9]{4}(-[0-9]{4})?$')
);
create unique index if not exists classes_identity_unique
  on public.classes (institution_id, lower(name), lower(division), academic_year);
create index if not exists classes_institution_status_idx
  on public.classes (institution_id, status, name);

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete restrict,
  student_number text not null,
  full_name text not null,
  class_id uuid,
  status text not null default 'active' check (status in ('active','inactive','archived')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz,
  unique (institution_id, id),
  unique (institution_id, student_number),
  foreign key (institution_id, class_id)
    references public.classes(institution_id, id) on delete restrict,
  check (char_length(btrim(student_number)) between 1 and 40),
  check (student_number = btrim(student_number)),
  check (char_length(btrim(full_name)) between 1 and 160),
  check ((status = 'archived') = (archived_at is not null))
);
create index if not exists students_institution_class_status_idx
  on public.students (institution_id, class_id, status);
create index if not exists students_institution_name_idx
  on public.students (institution_id, full_name);

create table if not exists public.faculty_class_assignments (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete restrict,
  class_id uuid not null,
  user_id uuid not null,
  valid_from date not null default current_date,
  valid_to date,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (institution_id, id),
  foreign key (institution_id, class_id)
    references public.classes(institution_id, id) on delete restrict,
  foreign key (institution_id, user_id)
    references public.memberships(institution_id, user_id) on delete restrict,
  check (valid_to is null or valid_to >= valid_from)
);
create unique index if not exists faculty_assignment_current_unique
  on public.faculty_class_assignments (institution_id, class_id, user_id)
  where valid_to is null;
create index if not exists faculty_assignments_user_dates_idx
  on public.faculty_class_assignments (institution_id, user_id, valid_from, valid_to);

create or replace function public.validate_faculty_class_assignment()
returns trigger
language plpgsql security definer
set search_path = public, pg_temp
as $func$
declare
  member_role text;
  member_status text;
begin
  select role, status into member_role, member_status
    from public.memberships
   where institution_id = new.institution_id and user_id = new.user_id;
  if not found or member_role <> 'faculty' or member_status <> 'active' then
    raise exception 'Class assignments require an active faculty membership'
      using errcode = '23514';
  end if;
  return new;
end;
$func$;
revoke all on function public.validate_faculty_class_assignment() from public, anon, authenticated;
drop trigger if exists faculty_assignment_validate on public.faculty_class_assignments;
create trigger faculty_assignment_validate
before insert or update of institution_id, class_id, user_id on public.faculty_class_assignments
for each row execute function public.validate_faculty_class_assignment();

-- HMAC fingerprint only: the HMAC key and raw card UID stay in trusted server code.
-- This table intentionally has no client grants or client-facing policies.
create table if not exists public.rfid_credentials (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete restrict,
  student_id uuid not null,
  uid_fingerprint text not null,
  status text not null default 'active' check (status in ('active','revoked','lost')),
  issued_at timestamptz not null default now(),
  revoked_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (institution_id, id),
  foreign key (institution_id, student_id)
    references public.students(institution_id, id) on delete restrict,
  check (uid_fingerprint ~ '^[0-9a-f]{64}$'),
  check ((status = 'active' and revoked_at is null) or (status <> 'active' and revoked_at is not null))
);
create unique index if not exists rfid_active_fingerprint_unique
  on public.rfid_credentials (institution_id, uid_fingerprint)
  where status = 'active';
create index if not exists rfid_student_status_idx
  on public.rfid_credentials (institution_id, student_id, status);
create unique index if not exists rfid_one_active_card_per_student
  on public.rfid_credentials (institution_id, student_id)
  where status = 'active';

create or replace function public.has_class_access(_institution_id uuid, _class_id uuid)
returns boolean
language sql stable security definer
set search_path = public, auth, pg_temp
as $$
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
              and a.valid_from <= current_date
              and (a.valid_to is null or a.valid_to >= current_date)
          )
        )
      )
  );
$$;
create or replace function public.can_manage_core_records(_institution_id uuid)
returns boolean
language sql stable security definer
set search_path = public, auth, pg_temp
as $$
  select public.has_institution_role(_institution_id, array['owner','admin']);
$$;
revoke all on function public.has_class_access(uuid,uuid) from public, anon;
revoke all on function public.can_manage_core_records(uuid) from public, anon;
grant execute on function public.has_class_access(uuid,uuid) to authenticated;
grant execute on function public.can_manage_core_records(uuid) to authenticated;

create or replace function public.audit_core_record_change()
returns trigger
language plpgsql security definer
set search_path = public, auth, pg_temp
as $$
declare
  record_institution uuid;
  record_id uuid;
  record_kind text := tg_table_name;
  action_name text;
begin
  if tg_op = 'DELETE' then
    record_institution := old.institution_id;
    record_id := old.id;
  else
    record_institution := new.institution_id;
    record_id := new.id;
  end if;
  action_name := lower(record_kind) || '.' || lower(tg_op);
  insert into public.audit_events (
    institution_id, actor_user_id, action, resource_type, resource_id, outcome, metadata
  ) values (
    record_institution, auth.uid(), action_name, record_kind, record_id, 'success', '{}'::jsonb
  );
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;
revoke all on function public.audit_core_record_change() from public, anon, authenticated;

drop trigger if exists classes_set_updated_at on public.classes;
create trigger classes_set_updated_at before update on public.classes
for each row execute function public.set_updated_at();
drop trigger if exists students_set_updated_at on public.students;
create trigger students_set_updated_at before update on public.students
for each row execute function public.set_updated_at();

drop trigger if exists classes_audit_change on public.classes;
create trigger classes_audit_change after insert or update or delete on public.classes
for each row execute function public.audit_core_record_change();
drop trigger if exists students_audit_change on public.students;
create trigger students_audit_change after insert or update or delete on public.students
for each row execute function public.audit_core_record_change();
drop trigger if exists faculty_assignments_audit_change on public.faculty_class_assignments;
create trigger faculty_assignments_audit_change after insert or update or delete on public.faculty_class_assignments
for each row execute function public.audit_core_record_change();
drop trigger if exists rfid_credentials_audit_change on public.rfid_credentials;
create trigger rfid_credentials_audit_change after insert or update or delete on public.rfid_credentials
for each row execute function public.audit_core_record_change();

alter table public.classes enable row level security;
alter table public.students enable row level security;
alter table public.faculty_class_assignments enable row level security;
alter table public.rfid_credentials enable row level security;

revoke all on public.classes, public.students, public.faculty_class_assignments, public.rfid_credentials
  from public, anon, authenticated;
grant select on public.classes to authenticated;
grant insert (institution_id, name, division, academic_year) on public.classes to authenticated;
grant update (name, division, academic_year, status) on public.classes to authenticated;
grant select on public.students to authenticated;
grant insert (institution_id, student_number, full_name, class_id, created_by) on public.students to authenticated;
grant update (student_number, full_name, class_id, status, archived_at) on public.students to authenticated;
grant select on public.faculty_class_assignments to authenticated;
grant insert (institution_id, class_id, user_id, valid_from, valid_to, created_by) on public.faculty_class_assignments to authenticated;
grant update (valid_to) on public.faculty_class_assignments to authenticated;
-- RFID credential rows are deliberately service-role-only. Do not grant client access.

drop policy if exists classes_read_scoped on public.classes;
create policy classes_read_scoped on public.classes
for select to authenticated
using (public.has_class_access(institution_id, id));
drop policy if exists classes_insert_admin on public.classes;
create policy classes_insert_admin on public.classes
for insert to authenticated
with check (public.can_manage_core_records(institution_id));
drop policy if exists classes_update_admin on public.classes;
create policy classes_update_admin on public.classes
for update to authenticated
using (public.can_manage_core_records(institution_id))
with check (public.can_manage_core_records(institution_id));

drop policy if exists students_read_scoped on public.students;
create policy students_read_scoped on public.students
for select to authenticated
using (
  public.has_institution_role(institution_id, array['owner','admin','auditor'])
  or (class_id is not null and public.has_class_access(institution_id, class_id)
      and public.has_institution_role(institution_id, array['faculty']))
);
drop policy if exists students_insert_admin on public.students;
create policy students_insert_admin on public.students
for insert to authenticated
with check (
  public.can_manage_core_records(institution_id)
  and created_by = (select auth.uid())
);
drop policy if exists students_update_admin on public.students;
create policy students_update_admin on public.students
for update to authenticated
using (public.can_manage_core_records(institution_id))
with check (public.can_manage_core_records(institution_id));

drop policy if exists faculty_assignments_read_scoped on public.faculty_class_assignments;
create policy faculty_assignments_read_scoped on public.faculty_class_assignments
for select to authenticated
using (
  user_id = (select auth.uid())
  or public.can_manage_core_records(institution_id)
);
drop policy if exists faculty_assignments_insert_admin on public.faculty_class_assignments;
create policy faculty_assignments_insert_admin on public.faculty_class_assignments
for insert to authenticated
with check (
  public.can_manage_core_records(institution_id)
  and created_by = (select auth.uid())
);
drop policy if exists faculty_assignments_update_admin on public.faculty_class_assignments;
create policy faculty_assignments_update_admin on public.faculty_class_assignments
for update to authenticated
using (public.can_manage_core_records(institution_id))
with check (public.can_manage_core_records(institution_id));

comment on table public.classes is 'Institution-scoped academic classes; faculty visibility follows active assignments.';
comment on table public.students is 'Institution-scoped student records; faculty visibility is restricted to assigned classes.';
comment on table public.faculty_class_assignments is 'Time-bounded class assignments linking active faculty memberships to classes.';
comment on table public.rfid_credentials is 'Server-only keyed RFID UID fingerprints; raw UIDs and fingerprints are never exposed to browser clients.';
