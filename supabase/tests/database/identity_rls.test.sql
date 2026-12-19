begin;
create extension if not exists pgtap with schema extensions;
select plan(15);
insert into auth.users(id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
values
('10000000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000','authenticated','authenticated','owner-a@test.invalid','',now(),'{ "can_create_institution": true }','{}',now(),now()),
('20000000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000','authenticated','authenticated','user-b@test.invalid','',now(),'{}','{}',now(),now()),
('30000000-0000-4000-8000-000000000003','00000000-0000-0000-0000-000000000000','authenticated','authenticated','invite-c@test.invalid','',null,'{}','{}',now(),now())
on conflict(id) do nothing;
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated","aal":"aal2","app_metadata":{"can_create_institution":true}}',true);
select is((select count(*)::integer from public.profiles where id=auth.uid()),1,'auth trigger creates profile');
select lives_ok($$select public.create_institution_with_owner('Northstar Test Institute','northstar-test','Asia/Kolkata')$$,'MFA-authorised bootstrap creates tenant');
select is((select role from public.memberships where user_id=auth.uid()),'owner','creator receives owner membership');
select is((select count(*)::integer from public.institutions),1,'owner reads own institution');
select throws_ok($$select public.create_institution_with_owner('Bad Slug','Bad Slug','Asia/Kolkata')$$,'22023',null,'invalid slug rejected');
select set_config('test.institution_id',(select id::text from public.institutions where slug='northstar-test'),true);
select set_config('request.jwt.claim.sub','20000000-0000-4000-8000-000000000002',true);
select set_config('request.jwt.claims','{"sub":"20000000-0000-4000-8000-000000000002","role":"authenticated","aal":"aal1","app_metadata":{}}',true);
select is((select count(*)::integer from public.institutions),0,'cross-tenant institution invisible');
select throws_ok($$insert into public.memberships(institution_id,user_id,role,created_by) values(current_setting('test.institution_id')::uuid,'20000000-0000-4000-8000-000000000002','owner',auth.uid())$$,'42501',null,'user cannot self-assign owner');
select is(has_table_privilege('anon','public.institutions','SELECT'),false,'anonymous role has no SELECT grant');
select is(has_column_privilege('authenticated','public.profiles','display_name','UPDATE'),true,'members can update their display name');
select is(has_column_privilege('authenticated','public.profiles','created_at','UPDATE'),false,'members cannot update profile metadata');
reset role;
insert into public.memberships(institution_id,user_id,role,status,created_by)
values(current_setting('test.institution_id')::uuid,'30000000-0000-4000-8000-000000000003','faculty','invited','10000000-0000-4000-8000-000000000001');
select is((select status from public.memberships where user_id='30000000-0000-4000-8000-000000000003'),'invited','invited member has no active access before verification');
update auth.users set email_confirmed_at=now() where id='30000000-0000-4000-8000-000000000003';
select is((select status from public.memberships where user_id='30000000-0000-4000-8000-000000000003'),'active','verified email activates invited membership');
set local role service_role;
select is(public.consume_invitation_rate_limit(current_setting('test.institution_id')::uuid,'10000000-0000-4000-8000-000000000001',10),true,'first invitation request is allowed');
select is((select count(*)::integer from generate_series(1,9) g where public.consume_invitation_rate_limit(current_setting('test.institution_id')::uuid,'10000000-0000-4000-8000-000000000001',10)),9,'requests up to the configured limit are allowed');
select is(public.consume_invitation_rate_limit(current_setting('test.institution_id')::uuid,'10000000-0000-4000-8000-000000000001',10),false,'request above the configured limit is rejected');
reset role;
select * from finish();
rollback;
