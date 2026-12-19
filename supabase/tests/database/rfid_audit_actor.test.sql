begin;
create extension if not exists pgtap with schema extensions;
select plan(6);

insert into auth.users(id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
values
('71000000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000','authenticated','authenticated','rfid-audit-owner@test.invalid','',now(),'{"can_create_institution":true}','{}',now(),now()),
('72000000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000','authenticated','authenticated','rfid-audit-admin@test.invalid','',now(),'{}','{}',now(),now())
on conflict(id) do nothing;

set local role authenticated;
select set_config('request.jwt.claim.sub','71000000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"sub":"71000000-0000-4000-8000-000000000001","role":"authenticated","aal":"aal2","app_metadata":{"can_create_institution":true}}',true);
select lives_ok($$select public.create_institution_with_owner('RFID Audit Test','rfid-audit-test','Asia/Kolkata')$$,'owner creates RFID audit institution');
reset role;
select set_config('test.rfid_audit_institution',(select id::text from public.institutions where slug='rfid-audit-test'),true);
insert into public.memberships(institution_id,user_id,role,status,created_by) values
(current_setting('test.rfid_audit_institution')::uuid,'72000000-0000-4000-8000-000000000002','admin','active','71000000-0000-4000-8000-000000000001');
insert into public.students(institution_id,student_number,full_name,created_by)
values(current_setting('test.rfid_audit_institution')::uuid,'RFID001','RFID Test Student','71000000-0000-4000-8000-000000000001');
select set_config('test.rfid_audit_student',(select id::text from public.students where institution_id=current_setting('test.rfid_audit_institution')::uuid and student_number='RFID001'),true);

set local role service_role;
select set_config('request.jwt.claim.sub','',true);
select set_config('request.jwt.claims','{"role":"service_role"}',true);
select lives_ok($$insert into public.rfid_credentials(institution_id,student_id,uid_fingerprint,created_by) values(current_setting('test.rfid_audit_institution')::uuid, current_setting('test.rfid_audit_student')::uuid, repeat('a',64),'71000000-0000-4000-8000-000000000001')$$,'service role can issue an RFID credential');
reset role;
select is((select count(*)::integer from public.audit_events where institution_id=current_setting('test.rfid_audit_institution')::uuid and resource_type='rfid_credentials' and action='rfid_credentials.insert' and actor_user_id='71000000-0000-4000-8000-000000000001'),1,'credential issue audit preserves creator identity');
select is((select count(*)::integer from information_schema.columns where table_schema='public' and table_name='rfid_credentials' and column_name='uid'),0,'raw RFID UID is never stored as a database column');

set local role service_role;
select set_config('request.jwt.claim.sub','',true);
select set_config('request.jwt.claims','{"role":"service_role"}',true);
select lives_ok($$update public.rfid_credentials set status='revoked',revoked_at=now(),modified_by='72000000-0000-4000-8000-000000000002' where institution_id=current_setting('test.rfid_audit_institution')::uuid$$,'service role can revoke an RFID credential');
reset role;
select is((select count(*)::integer from public.audit_events where institution_id=current_setting('test.rfid_audit_institution')::uuid and resource_type='rfid_credentials' and action='rfid_credentials.update' and actor_user_id='72000000-0000-4000-8000-000000000002'),1,'credential revocation audit preserves administrator identity');

select * from finish();
rollback;
