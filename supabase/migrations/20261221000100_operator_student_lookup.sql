-- Phase 3 follow-up: minimal, read-only student lookup for operators.
-- Operators must not receive direct student-table read access or mutation rights.

create or replace function public.lookup_students_for_operator(
  _institution_id uuid,
  _query text
)
returns table (
  student_id uuid,
  student_number text,
  full_name text,
  class_name text,
  division text,
  status text
)
language sql
stable
security definer
set search_path = public, auth, pg_temp
as $func$
  select
    s.id,
    s.student_number,
    s.full_name,
    coalesce(c.name, ''),
    coalesce(c.division, ''),
    s.status
  from public.students s
  left join public.classes c
    on c.institution_id = s.institution_id
   and c.id = s.class_id
  where s.institution_id = _institution_id
    and char_length(btrim(coalesce(_query, ''))) between 2 and 80
    and (
      strpos(lower(s.student_number), lower(btrim(_query))) > 0
      or strpos(lower(s.full_name), lower(btrim(_query))) > 0
    )
    and exists (
      select 1
      from public.memberships m
      join public.institutions i on i.id = m.institution_id
      where m.institution_id = _institution_id
        and m.user_id = (select auth.uid())
        and m.role = 'operator'
        and m.status = 'active'
        and i.status = 'active'
    )
  order by s.full_name
  limit 20;
$func$;

revoke all on function public.lookup_students_for_operator(uuid,text) from public, anon;
grant execute on function public.lookup_students_for_operator(uuid,text) to authenticated;

comment on function public.lookup_students_for_operator(uuid,text)
  is 'Returns at most 20 minimal student lookup rows to an active operator in the specified active institution; does not grant direct student-table access.';
