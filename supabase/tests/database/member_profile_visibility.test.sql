begin;
create extension if not exists pgtap with schema extensions;
select plan(6);

insert into auth.users(id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
values
('51000000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000','authenticated','authenticated','profile-owner@test.invalid','',now(),'{"can_create_institution":true}','{}',now(),now()),
('52000000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000','authenticated','authenticated','profile-faculty@test.invalid','',now(),'{}','{}',now(),now()),
('53000000-0000-4000-8000-000000000003','00000000-0000-0000-0000-000000000000','authenticated','authenticated','profile-admin@test.invalid','',now(),'{}','{}',now(),now()),
('54000000-0000-4000-8000-000000000004','00000000-0000-0000-0000-000000000000','authenticated','authenticated','profile-foreign@test.invalid','',now(),'{}','{}',now(),now())
on conflict(id) do nothing;

set local role authenticated;
select set_config('request.jwt.claim.sub','51000000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"sub":"51000000-0000-4000-8000-000000000001","role":"authenticated","aal":"aal2","app_metadata":{"can_create_institution":true}}',true);
select lives_ok($$select public.create_institution_with_owner('Profile Visibility Test','profile-visibility-test','Asia/Kolkata')$$,'owner creates test institution');
reset role;
select set_config('test.profile_institution',(select id::text from public.institutions where slug='profile-visibility-test'),true);

insert into public.memberships(institution_id,user_id,role,status,created_by) values
(current_setting('test.profile_institution')::uuid,'52000000-0000-4000-8000-000000000002','faculty','active','51000000-0000-4000-8000-000000000001'),
(current_setting('test.profile_institution')::uuid,'53000000-0000-4000-8000-000000000003','admin','active','51000000-0000-4000-8000-000000000001');
insert into public.institutions(id,name,slug,timezone) values
('55000000-0000-4000-8000-000000000005','Other Profile Tenant','other-profile-test','Asia/Kolkata');
insert into public.memberships(institution_id,user_id,role,status,created_by) values
('55000000-0000-4000-8000-000000000005','54000000-0000-4000-8000-000000000004','faculty','active','54000000-0000-4000-8000-000000000004');

set local role authenticated;
select set_config('request.jwt.claim.sub','52000000-0000-4000-8000-000000000002',true);
select set_config('request.jwt.claims','{"sub":"52000000-0000-4000-8000-000000000002","role":"authenticated","aal":"aal1","app_metadata":{}}',true);
select is((select count(*)::integer from public.profiles where id='52000000-0000-4000-8000-000000000002'),1,'member can read own profile');
select is((select count(*)::integer from public.profiles where id='53000000-0000-4000-8000-000000000003'),0,'faculty cannot read another member profile');

select set_config('request.jwt.claim.sub','53000000-0000-4000-8000-000000000003',true);
select set_config('request.jwt.claims','{"sub":"53000000-0000-4000-8000-000000000003","role":"authenticated","aal":"aal1","app_metadata":{}}',true);
select is((select count(*)::integer from public.profiles where id='52000000-0000-4000-8000-000000000002'),0,'admin without aal2 cannot read staff profiles');

select set_config('request.jwt.claims','{"sub":"53000000-0000-4000-8000-000000000003","role":"authenticated","aal":"aal2","app_metadata":{}}',true);
select is((select count(*)::integer from public.profiles where id='52000000-0000-4000-8000-000000000002'),1,'aal2 admin can read active faculty profile in own institution');
select is((select count(*)::integer from public.profiles where id='54000000-0000-4000-8000-000000000004'),0,'admin cannot read a profile from another institution');

select * from finish();
rollback;
