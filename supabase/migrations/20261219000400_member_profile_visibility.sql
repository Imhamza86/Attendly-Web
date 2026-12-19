-- Permit institution administrators to see minimal profiles for their own members.
-- This enables faculty assignment pickers without exposing cross-tenant staff profiles.
create or replace function public.can_read_member_profile(_target_user_id uuid)
returns boolean
language sql stable security definer
set search_path = public, auth, pg_temp
as $func$
  select exists (
    select 1
    from public.memberships target
    where target.user_id = _target_user_id
      and target.status = 'active'
      and public.has_institution_role(target.institution_id, array['owner','admin'])
  );
$func$;

revoke all on function public.can_read_member_profile(uuid) from public, anon;
grant execute on function public.can_read_member_profile(uuid) to authenticated;

drop policy if exists profiles_read_self on public.profiles;
drop policy if exists profiles_read_self_or_admin on public.profiles;
create policy profiles_read_self_or_admin on public.profiles
for select to authenticated
using (
  id = (select auth.uid())
  or public.can_read_member_profile(id)
);

comment on function public.can_read_member_profile(uuid) is
  'Allows an AAL2 institution owner/admin to read the minimal profile of active members in their institution only.';
