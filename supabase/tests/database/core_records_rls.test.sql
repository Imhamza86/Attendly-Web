begin;
create extension if not exists pgtap with schema extensions;
select plan(19);

insert into auth.users(id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
values
('41000000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000','authenticated','authenticated','core-owner@test.invalid','',now(),'{ "can_create_institution": true }','{}',now(),now()),
('42000000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000','authenticated','authenticated','core-faculty@test.invalid','',now(),'{}','{}',now(),now()),
('43000000-0000-4000-8000-000000000003','00000000-0000-0000-0000-000000000000','authenticated','authenticated','core-admin@test.invalid','',now(),'{}','{}',now(),now()),
('44000000-0000-4000-8000-000000000004','00000000-0000-0000-0000-000000000000','authenticated','authenticated','core-other@test.invalid','',now(),'{}','{}',now(),now()),
('49000000-0000-4000-8000-000000000009','00000000-0000-0000-0000-000000000000','authenticated','authenticated','core-operator@test.invalid','',now(),'{}','{}',now(),now())
on conflict(id) do nothing;

set local role authenticated;
select set_config('request.jwt.claim.sub','41000000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"sub":"41000000-0000-4000-8000-000000000001","role":"authenticated","aal":"aal2","app_metadata":{"can_create_institution":true}}',true);
select lives_ok($$select public.create_institution_with_owner('Core Records Test','core-records-test','Asia/Kolkata')$$,'owner creates test institution');
reset role;
select set_config('test.core_institution',(select id::text from public.institutions where slug='core-records-test'),true);


insert into public.memberships(institution_id,user_id,role,status,created_by) values
(current_setting('test.core_institution')::uuid,'42000000-0000-4000-8000-000000000002','faculty','active','41000000-0000-4000-8000-000000000001'),
(current_setting('test.core_institution')::uuid,'43000000-0000-4000-8000-000000000003','admin','active','41000000-0000-4000-8000-000000000001'),
(current_setting('test.core_institution')::uuid,'44000000-0000-4000-8000-000000000004','faculty','active','41000000-0000-4000-8000-000000000001'),
(current_setting('test.core_institution')::uuid,'49000000-0000-4000-8000-000000000009','operator','active','41000000-0000-4000-8000-000000000001');
select throws_ok('insert into public.faculty_class_assignments(institution_id,class_id,user_id,created_by) values(current_setting(''test.core_institution'')::uuid,''45000000-0000-4000-8000-000000000005'',''43000000-0000-4000-8000-000000000003'',''41000000-0000-4000-8000-000000000001'')','23514',null,'only active faculty memberships can be assigned to classes');

insert into public.classes(id,institution_id,name,division,academic_year) values
('45000000-0000-4000-8000-000000000005',current_setting('test.core_institution')::uuid,'Computer Science','A','2026-2027'),
('46000000-0000-4000-8000-000000000006',current_setting('test.core_institution')::uuid,'Electronics','B','2026-2027');

insert into public.students(id,institution_id,student_number,full_name,class_id,created_by) values
('47000000-0000-4000-8000-000000000007',current_setting('test.core_institution')::uuid,'CS001','Student One','45000000-0000-4000-8000-000000000005','41000000-0000-4000-8000-000000000001'),
('48000000-0000-4000-8000-000000000008',current_setting('test.core_institution')::uuid,'EC001','Student Two','46000000-0000-4000-8000-000000000006','41000000-0000-4000-8000-000000000001');

insert into public.faculty_class_assignments(institution_id,class_id,user_id,created_by)
values(current_setting('test.core_institution')::uuid,'45000000-0000-4000-8000-000000000005','42000000-0000-4000-8000-000000000002','41000000-0000-4000-8000-000000000001');

set local role authenticated;
select set_config('request.jwt.claim.sub','42000000-0000-4000-8000-000000000002',true);
select set_config('request.jwt.claims','{"sub":"42000000-0000-4000-8000-000000000002","role":"authenticated","aal":"aal1","app_metadata":{}}',true);
select is((select count(*)::integer from public.classes),1,'faculty sees only assigned class');
select is((select count(*)::integer from public.students),1,'faculty sees only assigned-class students');
select is((select count(*)::integer from public.faculty_class_assignments),1,'faculty sees own class assignment');
select is(public.has_class_access(current_setting('test.core_institution')::uuid,'46000000-0000-4000-8000-000000000006'),false,'faculty cannot access an unassigned class');
select throws_ok($$insert into public.students(institution_id,student_number,full_name,created_by) values(current_setting('test.core_institution')::uuid,'CS002','Not Allowed',auth.uid())$$,'42501',null,'faculty cannot create student records');
select is(has_table_privilege('authenticated','public.rfid_credentials','SELECT'),false,'browser roles cannot read RFID fingerprints');
select is(has_table_privilege('authenticated','public.rfid_credentials','INSERT'),false,'browser roles cannot issue RFID credentials');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','43000000-0000-4000-8000-000000000003',true);
select set_config('request.jwt.claims','{"sub":"43000000-0000-4000-8000-000000000003","role":"authenticated","aal":"aal2","app_metadata":{}}',true);
select is((select count(*)::integer from public.students),2,'admin sees all institution students');
select lives_ok($$insert into public.students(institution_id,student_number,full_name,created_by) values(current_setting('test.core_institution')::uuid,'CS002','Student Three',auth.uid())$$,'admin can create student');
select lives_ok($$update public.students set status='inactive' where student_number='CS001'$$,'admin can update student lifecycle');
select throws_ok($$insert into public.students(institution_id,student_number,full_name,created_by) values(current_setting('test.core_institution')::uuid,'CS001','Duplicate',auth.uid())$$,'23505',null,'duplicate student number rejected');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','49000000-0000-4000-8000-000000000009',true);
select set_config('request.jwt.claims','{"sub":"49000000-0000-4000-8000-000000000009","role":"authenticated","aal":"aal1","app_metadata":{}}',true);
select is((select count(*)::integer from public.students),0,'operator cannot enumerate the student table directly');
select is((select count(*)::integer from public.lookup_students_for_operator(current_setting('test.core_institution')::uuid,'Student')),2,'operator can search matching student names');
select is((select count(*)::integer from public.lookup_students_for_operator(current_setting('test.core_institution')::uuid,'CS001')),1,'operator can search by student number');
select is((select count(*)::integer from public.lookup_students_for_operator(current_setting('test.core_institution')::uuid,'x')),0,'operator lookup requires at least two characters');
select throws_ok($$insert into public.students(institution_id,student_number,full_name,created_by) values(current_setting('test.core_institution')::uuid,'OP001','Operator Cannot Create',auth.uid())$$,'42501',null,'operator cannot create student records');
reset role;

select is((select count(*)::integer from public.audit_events where institution_id=current_setting('test.core_institution')::uuid and resource_type in ('classes','students','faculty_class_assignments')),7,'core record changes create audit events');
select * from finish();
rollback;
