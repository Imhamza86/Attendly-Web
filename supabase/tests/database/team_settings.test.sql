begin;
create extension if not exists pgtap with schema extensions;
select plan(33);

insert into auth.users(id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
values
('60000000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000','authenticated','authenticated','team-owner@test.invalid','',now(),'{"can_create_institution":true}','{}',now(),now()),
('60000000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000','authenticated','authenticated','team-admin@test.invalid','',now(),'{}','{}',now(),now()),
('60000000-0000-4000-8000-000000000003','00000000-0000-0000-0000-000000000000','authenticated','authenticated','team-faculty@test.invalid','',now(),'{}','{}',now(),now())
on conflict(id) do nothing;

set local role authenticated;
select set_config('request.jwt.claim.sub','60000000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"sub":"60000000-0000-4000-8000-000000000001","role":"authenticated","aal":"aal2","app_metadata":{"can_create_institution":true}}',true);
select lives_ok($$select public.create_institution_with_owner('Team Test Institute','team-test','Asia/Kolkata')$$,'owner creates test institution');
select set_config('test.team_institution',(select id::text from public.institutions where slug='team-test'),true);
reset role;

set local role service_role;
insert into public.memberships(institution_id,user_id,role,status,created_by)
values
(current_setting('test.team_institution')::uuid,'60000000-0000-4000-8000-000000000002','admin','active','60000000-0000-4000-8000-000000000001'),
(current_setting('test.team_institution')::uuid,'60000000-0000-4000-8000-000000000003','faculty','active','60000000-0000-4000-8000-000000000001');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','60000000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"sub":"60000000-0000-4000-8000-000000000001","role":"authenticated","aal":"aal2","app_metadata":{"can_create_institution":true}}',true);
select is((select count(*)::integer from public.get_institution_member_directory(current_setting('test.team_institution')::uuid)),3,'owner sees institution member directory');
select lives_ok($$select public.manage_institution_membership(current_setting('test.team_institution')::uuid,(select id from public.memberships where user_id='60000000-0000-4000-8000-000000000003'),'operator',null)$$,'owner can change member role');
select is((select role from public.memberships where user_id='60000000-0000-4000-8000-000000000003'),'operator','role change is applied');
select lives_ok($$select public.manage_institution_membership(current_setting('test.team_institution')::uuid,(select id from public.memberships where user_id='60000000-0000-4000-8000-000000000003'),null,'suspended')$$,'owner can suspend a member');
select is((select status from public.memberships where user_id='60000000-0000-4000-8000-000000000003'),'suspended','member is suspended');
select lives_ok($$select public.manage_institution_membership(current_setting('test.team_institution')::uuid,(select id from public.memberships where user_id='60000000-0000-4000-8000-000000000003'),null,'active')$$,'owner can reactivate a suspended member');
select is((select status from public.memberships where user_id='60000000-0000-4000-8000-000000000003'),'active','member is reactivated');
select lives_ok($$select public.update_institution_settings(current_setting('test.team_institution')::uuid,'Team Test College','UTC')$$,'owner can update institution settings');
select is((select name from public.institutions where id=current_setting('test.team_institution')::uuid),'Team Test College','institution name is updated');
select is((select timezone from public.institutions where id=current_setting('test.team_institution')::uuid),'UTC','institution timezone is updated');
select throws_ok($$select public.update_institution_settings(current_setting('test.team_institution')::uuid,'Invalid Timezone College','Not/AZone')$$,'22023',null,'invalid timezone is rejected');
select throws_ok($$select public.manage_institution_membership(current_setting('test.team_institution')::uuid,(select id from public.memberships where role='owner' and institution_id=current_setting('test.team_institution')::uuid),'admin',null)$$,'42501',null,'owner membership cannot be changed');
select is((select count(*)::integer from public.audit_events where institution_id=current_setting('test.team_institution')::uuid and action in('membership.update','institution.settings.update')),4,'membership and settings changes are audited');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','60000000-0000-4000-8000-000000000002',true);
select set_config('request.jwt.claims','{"sub":"60000000-0000-4000-8000-000000000002","role":"authenticated","aal":"aal2","app_metadata":{}}',true);
select is((select count(*)::integer from public.get_institution_member_directory(current_setting('test.team_institution')::uuid)),3,'admin sees institution member directory');
select throws_ok($$select public.manage_institution_membership(current_setting('test.team_institution')::uuid,(select id from public.memberships where user_id='60000000-0000-4000-8000-000000000003'),'admin',null)$$,'42501',null,'admin cannot assign administrator role');
select lives_ok($$select public.manage_institution_membership(current_setting('test.team_institution')::uuid,(select id from public.memberships where user_id='60000000-0000-4000-8000-000000000003'),'auditor',null)$$,'admin can assign a permitted non-admin role');
select is((select role from public.memberships where user_id='60000000-0000-4000-8000-000000000003'),'auditor','admin role change is applied');
select throws_ok($$select public.update_institution_settings(current_setting('test.team_institution')::uuid,'Admin Cannot Change','UTC')$$,'42501',null,'admin cannot change owner-only institution settings');
select set_config('request.jwt.claims','{"sub":"60000000-0000-4000-8000-000000000002","role":"authenticated","aal":"aal1","app_metadata":{}}',true);
select throws_ok($$select * from public.get_institution_member_directory(current_setting('test.team_institution')::uuid)$$,'42501',null,'member directory requires AAL2');
select throws_ok($$select public.manage_institution_membership(current_setting('test.team_institution')::uuid,(select id from public.memberships where user_id='60000000-0000-4000-8000-000000000003'),'faculty',null)$$,'42501',null,'membership management requires AAL2');
reset role;

select is(has_table_privilege('service_role','public.memberships','SELECT'),true,'service role can read memberships for invitation checks');
select is(has_table_privilege('service_role','public.memberships','INSERT'),true,'service role can insert invited memberships');
select is(has_table_privilege('service_role','public.memberships','DELETE'),true,'service role can roll back failed invitations');
select is(has_table_privilege('service_role','public.institutions','SELECT'),true,'service role can verify institution status');
select is(has_table_privilege('service_role','public.audit_events','INSERT'),true,'service role can write invitation and device audit events');
select is(has_table_privilege('service_role','public.audit_events','SELECT'),true,'service role can read audit events for Edge Function checks');
select is(has_table_privilege('service_role','public.rfid_credentials','SELECT'),true,'service role can read RFID credentials for secure management');
select is(has_table_privilege('service_role','public.rfid_credentials','INSERT'),true,'service role can issue RFID credentials');
select is(has_table_privilege('service_role','public.rfid_credentials','UPDATE'),true,'service role can rotate and revoke RFID credentials');
select is(has_table_privilege('authenticated','public.memberships','INSERT'),false,'authenticated clients cannot insert memberships directly');
select is(has_table_privilege('authenticated','public.memberships','UPDATE'),false,'authenticated clients cannot update memberships directly');
select is(has_table_privilege('authenticated','public.institutions','UPDATE'),false,'authenticated clients cannot update institution settings directly');

select * from finish();
rollback;
