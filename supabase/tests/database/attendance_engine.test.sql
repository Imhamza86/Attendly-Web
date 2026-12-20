begin;
create extension if not exists pgtap with schema extensions;
select plan(28);

insert into auth.users(id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
values
('81000000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000','authenticated','authenticated','attendance-owner@test.invalid','',now(),'{"can_create_institution":true}','{}',now(),now()),
('82000000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000','authenticated','authenticated','attendance-faculty@test.invalid','',now(),'{}','{}',now(),now()),
('83000000-0000-4000-8000-000000000003','00000000-0000-0000-0000-000000000000','authenticated','authenticated','attendance-outsider@test.invalid','',now(),'{}','{}',now(),now()),
('84000000-0000-4000-8000-000000000004','00000000-0000-0000-0000-000000000000','authenticated','authenticated','attendance-admin@test.invalid','',now(),'{}','{}',now(),now())
on conflict(id) do nothing;

set local role authenticated;
select set_config('request.jwt.claim.sub','81000000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"sub":"81000000-0000-4000-8000-000000000001","role":"authenticated","aal":"aal2","app_metadata":{"can_create_institution":true}}',true);
select lives_ok($$select public.create_institution_with_owner('Attendance Engine Test','attendance-engine-test','Asia/Kolkata')$$,'owner creates attendance test institution');
reset role;
select set_config('test.attendance_institution',(select id::text from public.institutions where slug='attendance-engine-test'),true);

insert into public.memberships(institution_id,user_id,role,status,created_by) values
(current_setting('test.attendance_institution')::uuid,'82000000-0000-4000-8000-000000000002','faculty','active','81000000-0000-4000-8000-000000000001'),
(current_setting('test.attendance_institution')::uuid,'83000000-0000-4000-8000-000000000003','faculty','active','81000000-0000-4000-8000-000000000001'),
(current_setting('test.attendance_institution')::uuid,'84000000-0000-4000-8000-000000000004','admin','active','81000000-0000-4000-8000-000000000001');

insert into public.classes(institution_id,name,division,academic_year) values
(current_setting('test.attendance_institution')::uuid,'Computer Science','A','2026-2027'),
(current_setting('test.attendance_institution')::uuid,'Mechanical','B','2026-2027');
select set_config('test.attendance_class_a',(select id::text from public.classes where institution_id=current_setting('test.attendance_institution')::uuid and name='Computer Science'),true);
select set_config('test.attendance_class_b',(select id::text from public.classes where institution_id=current_setting('test.attendance_institution')::uuid and name='Mechanical'),true);

insert into public.students(institution_id,student_number,full_name,class_id,status,created_by) values
(current_setting('test.attendance_institution')::uuid,'ATT001','Student One',current_setting('test.attendance_class_a')::uuid,'active','81000000-0000-4000-8000-000000000001'),
(current_setting('test.attendance_institution')::uuid,'ATT002','Student Two',current_setting('test.attendance_class_a')::uuid,'active','81000000-0000-4000-8000-000000000001'),
(current_setting('test.attendance_institution')::uuid,'ATT003','Inactive Student',current_setting('test.attendance_class_a')::uuid,'inactive','81000000-0000-4000-8000-000000000001'),
(current_setting('test.attendance_institution')::uuid,'ATT004','Other Class Student',current_setting('test.attendance_class_b')::uuid,'active','81000000-0000-4000-8000-000000000001');
select set_config('test.attendance_student_one',(select id::text from public.students where institution_id=current_setting('test.attendance_institution')::uuid and student_number='ATT001'),true);
select set_config('test.attendance_student_two',(select id::text from public.students where institution_id=current_setting('test.attendance_institution')::uuid and student_number='ATT002'),true);
select set_config('test.attendance_student_inactive',(select id::text from public.students where institution_id=current_setting('test.attendance_institution')::uuid and student_number='ATT003'),true);
select set_config('test.attendance_student_other',(select id::text from public.students where institution_id=current_setting('test.attendance_institution')::uuid and student_number='ATT004'),true);

insert into public.faculty_class_assignments(institution_id,class_id,user_id,valid_from,created_by)
values(current_setting('test.attendance_institution')::uuid,current_setting('test.attendance_class_a')::uuid,'82000000-0000-4000-8000-000000000002',current_date-1,'81000000-0000-4000-8000-000000000001');

set local role authenticated;
select set_config('request.jwt.claim.sub','81000000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"sub":"81000000-0000-4000-8000-000000000001","role":"authenticated","aal":"aal2","app_metadata":{"can_create_institution":true}}',true);
select is((public.record_manual_attendance(current_setting('test.attendance_institution')::uuid,current_setting('test.attendance_student_one')::uuid,'IN',now()-interval '2 hours','owner-in-0001')->>'status'),'accepted','first IN is accepted');
select set_config('test.attendance_session_one',(select id::text from public.attendance_sessions where institution_id=current_setting('test.attendance_institution')::uuid and student_id=current_setting('test.attendance_student_one')::uuid),true);
select is((public.record_manual_attendance(current_setting('test.attendance_institution')::uuid,current_setting('test.attendance_student_one')::uuid,'IN',now()-interval '2 hours','owner-in-0001')->>'status'),'duplicate','same idempotency key is replay-safe');
select is((public.record_manual_attendance(current_setting('test.attendance_institution')::uuid,current_setting('test.attendance_student_one')::uuid,'IN',now()-interval '110 minutes','owner-in-0002')->>'status'),'duplicate','second IN is rejected as duplicate');
select is((public.record_manual_attendance(current_setting('test.attendance_institution')::uuid,current_setting('test.attendance_student_two')::uuid,'IN',now()-interval '2 days','owner-past-in-0001')->>'status'),'invalid_time','manual attendance cannot be backdated');
select is((public.record_manual_attendance(current_setting('test.attendance_institution')::uuid,current_setting('test.attendance_student_one')::uuid,'OUT',now()-interval '1 hour','owner-out-0001')->>'status'),'accepted','OUT after IN is accepted');
select is((public.record_manual_attendance(current_setting('test.attendance_institution')::uuid,current_setting('test.attendance_student_one')::uuid,'OUT',now()-interval '1 hour','owner-out-0002')->>'status'),'duplicate','second OUT is rejected as duplicate');
select is((public.record_manual_attendance(current_setting('test.attendance_institution')::uuid,current_setting('test.attendance_student_two')::uuid,'OUT',now(),'owner-out-before-in')->>'status'),'conflict','OUT without IN is rejected');
select is((public.record_manual_attendance(current_setting('test.attendance_institution')::uuid,current_setting('test.attendance_student_inactive')::uuid,'IN',now(),'inactive-in-0001')->>'status'),'student_unavailable','inactive student is rejected');

select set_config('request.jwt.claim.sub','82000000-0000-4000-8000-000000000002',true);
select set_config('request.jwt.claims','{"sub":"82000000-0000-4000-8000-000000000002","role":"authenticated","aal":"aal1","app_metadata":{}}',true);
select is((public.record_manual_attendance(current_setting('test.attendance_institution')::uuid,current_setting('test.attendance_student_two')::uuid,'IN',now()-interval '30 minutes','faculty-in-0001')->>'status'),'accepted','faculty can mark an assigned class');
select is((public.record_manual_attendance(current_setting('test.attendance_institution')::uuid,current_setting('test.attendance_student_other')::uuid,'IN',now(),'faculty-out-0001')->>'status'),'not_authorised','faculty cannot mark an unassigned class');

select set_config('request.jwt.claim.sub','84000000-0000-4000-8000-000000000004',true);
select set_config('request.jwt.claims','{"sub":"84000000-0000-4000-8000-000000000004","role":"authenticated","aal":"aal1","app_metadata":{}}',true);
select is((public.record_manual_attendance(current_setting('test.attendance_institution')::uuid,current_setting('test.attendance_student_other')::uuid,'IN',now()-interval '30 minutes','admin-aal1-in-1')->>'status'),'not_authorised','admin without AAL2 cannot mark attendance');

select set_config('request.jwt.claims','{"sub":"84000000-0000-4000-8000-000000000004","role":"authenticated","aal":"aal2","app_metadata":{}}',true);
select is((public.record_manual_attendance(current_setting('test.attendance_institution')::uuid,current_setting('test.attendance_student_other')::uuid,'IN',now()-interval '30 minutes','admin-aal2-in-1')->>'status'),'accepted','AAL2 admin can mark attendance');
select set_config('test.attendance_session_other',(select id::text from public.attendance_sessions where institution_id=current_setting('test.attendance_institution')::uuid and student_id=current_setting('test.attendance_student_other')::uuid),true);
select is((public.correct_attendance_session(current_setting('test.attendance_session_one')::uuid,now()-interval '2 days',now()-interval '2 days'+interval '1 hour','Wrong date correction attempt')->>'status'),'invalid_correction','correction timestamps must stay on the session date');
select is((public.correct_attendance_session(current_setting('test.attendance_session_one')::uuid,now()-interval '3 hours',now()-interval '2 hours','Corrected after register review')->>'status'),'accepted','AAL2 admin correction is accepted');
select is((select count(*)::integer from public.attendance_adjustments where institution_id=current_setting('test.attendance_institution')::uuid and session_id=current_setting('test.attendance_session_one')::uuid),1,'correction creates immutable adjustment history');
select is((select count(*)::integer from public.audit_events where institution_id=current_setting('test.attendance_institution')::uuid and action='attendance.correct' and actor_user_id='84000000-0000-4000-8000-000000000004'),1,'correction audit identifies the administrator');
reset role;
set local role service_role;
select throws_ok($stmt$update public.attendance_events set event_type='OUT' where institution_id=current_setting('test.attendance_institution')::uuid$stmt$,'55000','Attendance history is append-only','attendance events cannot be edited');
select throws_ok($stmt$update public.attendance_adjustments set reason='rewritten reason' where institution_id=current_setting('test.attendance_institution')::uuid$stmt$,'55000','Attendance history is append-only','attendance corrections cannot be edited');
reset role;
set local role authenticated;

select set_config('request.jwt.claim.sub','82000000-0000-4000-8000-000000000002',true);
select set_config('request.jwt.claims','{"sub":"82000000-0000-4000-8000-000000000002","role":"authenticated","aal":"aal1","app_metadata":{}}',true);
select is((public.correct_attendance_session(current_setting('test.attendance_session_one')::uuid,now()-interval '3 hours',now()-interval '2 hours','Faculty attempted correction')->>'status'),'not_authorised','faculty cannot approve attendance corrections');
select is((select count(*)::integer from public.attendance_sessions where institution_id=current_setting('test.attendance_institution')::uuid and class_id=current_setting('test.attendance_class_a')::uuid),2,'faculty can read sessions for assigned class');
select is((select count(*)::integer from public.attendance_sessions where institution_id=current_setting('test.attendance_institution')::uuid and class_id=current_setting('test.attendance_class_b')::uuid),0,'faculty cannot read another class sessions');
select is((select count(*)::integer from public.attendance_events where institution_id=current_setting('test.attendance_institution')::uuid and class_id=current_setting('test.attendance_class_a')::uuid),3,'faculty can read assigned-class event history');
select is((select count(*)::integer from public.attendance_events where institution_id=current_setting('test.attendance_institution')::uuid and class_id=current_setting('test.attendance_class_b')::uuid),0,'faculty cannot read another class event history');
select is(has_table_privilege('authenticated','public.attendance_events','INSERT'),false,'browser cannot insert attendance events directly');
select is(has_table_privilege('authenticated','public.attendance_sessions','UPDATE'),false,'browser cannot mutate canonical attendance sessions directly');
select is(has_function_privilege('authenticated','public.record_attendance_event(uuid,uuid,uuid,text,timestamptz,text,text,uuid,uuid,jsonb)','EXECUTE'),false,'browser cannot call the trusted event processor directly');
select is(has_function_privilege('authenticated','public.record_manual_attendance(uuid,uuid,text,timestamptz,text)','EXECUTE'),true,'authenticated users can use scoped manual attendance RPC');

select * from finish();
rollback;
