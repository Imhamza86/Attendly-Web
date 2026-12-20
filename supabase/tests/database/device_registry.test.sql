begin;
create extension if not exists pgtap with schema extensions;
select plan(48);

insert into auth.users(id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
values
('81000000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000','authenticated','authenticated','device-owner@test.invalid','',now(),'{ "can_create_institution": true }','{}',now(),now()),
('82000000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000','authenticated','authenticated','device-faculty@test.invalid','',now(),'{}','{}',now(),now()),
('83000000-0000-4000-8000-000000000003','00000000-0000-0000-0000-000000000000','authenticated','authenticated','device-operator@test.invalid','',now(),'{}','{}',now(),now()),
('84000000-0000-4000-8000-000000000004','00000000-0000-0000-0000-000000000000','authenticated','authenticated','device-auditor@test.invalid','',now(),'{}','{}',now(),now())
on conflict(id) do nothing;

set local role authenticated;
select set_config('request.jwt.claim.sub','81000000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"sub":"81000000-0000-4000-8000-000000000001","role":"authenticated","aal":"aal2","app_metadata":{"can_create_institution":true}}',true);
select lives_ok($$select public.create_institution_with_owner('Device Registry Test','device-registry-test','Asia/Kolkata')$$,'owner creates device registry institution');
reset role;
select set_config('test.device_institution',(select id::text from public.institutions where slug='device-registry-test'),true);

insert into public.memberships(institution_id,user_id,role,status,created_by) values
(current_setting('test.device_institution')::uuid,'82000000-0000-4000-8000-000000000002','faculty','active','81000000-0000-4000-8000-000000000001'),
(current_setting('test.device_institution')::uuid,'83000000-0000-4000-8000-000000000003','operator','active','81000000-0000-4000-8000-000000000001'),
(current_setting('test.device_institution')::uuid,'84000000-0000-4000-8000-000000000004','auditor','active','81000000-0000-4000-8000-000000000001');

insert into public.classes(id,institution_id,name,division,academic_year) values
('85000000-0000-4000-8000-000000000005',current_setting('test.device_institution')::uuid,'Computer Science','A','2026-2027'),
('86000000-0000-4000-8000-000000000006',current_setting('test.device_institution')::uuid,'Electronics','B','2026-2027');
insert into public.faculty_class_assignments(institution_id,class_id,user_id,created_by)
values(current_setting('test.device_institution')::uuid,'85000000-0000-4000-8000-000000000005','82000000-0000-4000-8000-000000000002','81000000-0000-4000-8000-000000000001');
insert into public.students(id,institution_id,student_number,full_name,class_id,created_by)
values('87000000-0000-4000-8000-000000000007',current_setting('test.device_institution')::uuid,'DEV001','Device Test Student','85000000-0000-4000-8000-000000000005','81000000-0000-4000-8000-000000000001');
insert into public.rfid_credentials(institution_id,student_id,uid_fingerprint,created_by)
values(current_setting('test.device_institution')::uuid,'87000000-0000-4000-8000-000000000007',repeat('1',64),'81000000-0000-4000-8000-000000000001');
select set_config('test.device_card',(select id::text from public.rfid_credentials where uid_fingerprint=repeat('1',64)),true);

set local role service_role;
select set_config('test.device_one',(public.provision_device(current_setting('test.device_institution')::uuid,'NODE-01','Main Gate Reader','85000000-0000-4000-8000-000000000005','aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa','81000000-0000-4000-8000-000000000001')->>'device_id'),true);
select set_config('test.device_two',(public.provision_device(current_setting('test.device_institution')::uuid,'NODE-02','Lab Reader','86000000-0000-4000-8000-000000000006','bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb','81000000-0000-4000-8000-000000000001')->>'device_id'),true);
select set_config('test.device_unassigned',(public.provision_device(current_setting('test.device_institution')::uuid,'NODE-03','Mobile Reader',null,'cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc','81000000-0000-4000-8000-000000000001')->>'device_id'),true);
reset role;

select is(has_function_privilege('service_role','public.provision_device(uuid,text,text,uuid,text,uuid)','EXECUTE'),true,'service role can provision devices');
select is(has_function_privilege('service_role','public.record_device_scan(uuid,uuid,text,uuid,uuid,timestamptz,text)','EXECUTE'),true,'service role can record device scans');
select is(has_function_privilege('authenticated','public.record_device_scan(uuid,uuid,text,uuid,uuid,timestamptz,text)','EXECUTE'),false,'browser roles cannot record device scans');
select is(has_function_privilege('service_role','public.consume_device_scan_rate_limit(uuid,integer)','EXECUTE'),true,'service role can consume device scan limits');
select is(public.consume_device_scan_rate_limit(current_setting('test.device_one')::uuid,2),true,'first device scan in minute is allowed');
select is(public.consume_device_scan_rate_limit(current_setting('test.device_one')::uuid,2),true,'second device scan in minute is allowed');
select is(public.consume_device_scan_rate_limit(current_setting('test.device_one')::uuid,2),false,'device scan above per-minute limit is rejected');
select set_config('test.device_event',(public.record_device_scan(current_setting('test.device_institution')::uuid,current_setting('test.device_one')::uuid,'90000000-0000-4000-8000-000000000001',current_setting('test.device_card')::uuid,'87000000-0000-4000-8000-000000000007',now()-interval '2 minutes','0.1.0')->>'event_id'),true);
select is((select response->>'status' from public.device_scan_requests where device_id=current_setting('test.device_one')::uuid and request_id='90000000-0000-4000-8000-000000000001'),'accepted','first device scan records attendance');
select is((select response->>'event_type' from public.device_scan_requests where device_id=current_setting('test.device_one')::uuid and request_id='90000000-0000-4000-8000-000000000001'),'IN','first device scan is IN');
select is((public.record_device_scan(current_setting('test.device_institution')::uuid,current_setting('test.device_one')::uuid,'90000000-0000-4000-8000-000000000001',null,null,now(),'0.1.0')->>'event_id'),current_setting('test.device_event'),'same request ID replays the original event');
select is((select count(*)::integer from public.device_scan_requests where device_id=current_setting('test.device_one')::uuid and request_id='90000000-0000-4000-8000-000000000001'),1,'same request ID is stored exactly once');
select is((public.record_device_scan(current_setting('test.device_institution')::uuid,current_setting('test.device_one')::uuid,'90000000-0000-4000-8000-000000000002',current_setting('test.device_card')::uuid,'87000000-0000-4000-8000-000000000007',now()-interval '1 minute','0.1.0')->>'status'),'accepted','second device scan is accepted');
select is((select response->>'event_type' from public.device_scan_requests where device_id=current_setting('test.device_one')::uuid and request_id='90000000-0000-4000-8000-000000000002'),'OUT','second device scan is OUT');
select is((public.record_device_scan(current_setting('test.device_institution')::uuid,current_setting('test.device_one')::uuid,'90000000-0000-4000-8000-000000000003',current_setting('test.device_card')::uuid,'87000000-0000-4000-8000-000000000007',now(),'0.1.0')->>'status'),'daily_limit_reached','third device scan is rejected');
select is((public.record_device_scan(current_setting('test.device_institution')::uuid,current_setting('test.device_one')::uuid,'90000000-0000-4000-8000-000000000004',null,null,now(),'0.1.0')->>'status'),'unknown_card','unknown card is rejected and cached');
select is((public.record_device_scan(current_setting('test.device_institution')::uuid,current_setting('test.device_one')::uuid,'90000000-0000-4000-8000-000000000004',current_setting('test.device_card')::uuid,'87000000-0000-4000-8000-000000000007',now(),'0.1.0')->>'status'),'unknown_card','unknown-card retry replays the original rejection');
select is((public.record_device_scan(current_setting('test.device_institution')::uuid,current_setting('test.device_two')::uuid,'90000000-0000-4000-8000-000000000005',current_setting('test.device_card')::uuid,'87000000-0000-4000-8000-000000000007',now(),'0.1.0')->>'status'),'class_mismatch','class-assigned reader rejects another class');
select is((public.record_device_scan(current_setting('test.device_institution')::uuid,current_setting('test.device_one')::uuid,'90000000-0000-4000-8000-000000000006',current_setting('test.device_card')::uuid,'87000000-0000-4000-8000-000000000007',now()-interval '10 minutes','0.1.0')->>'status'),'invalid_time','stale device timestamp is rejected');
update public.rfid_credentials set status='revoked',revoked_at=now(),modified_by='81000000-0000-4000-8000-000000000001'
 where id=current_setting('test.device_card')::uuid;
select is((public.record_device_scan(current_setting('test.device_institution')::uuid,current_setting('test.device_one')::uuid,'90000000-0000-4000-8000-000000000007',current_setting('test.device_card')::uuid,'87000000-0000-4000-8000-000000000007',now(),'0.1.0')->>'status'),'inactive_card','revoked card is rejected');
select is((select count(*)::integer from public.attendance_events where device_id=current_setting('test.device_one')::uuid and student_id='87000000-0000-4000-8000-000000000007'),2,'only one IN and one OUT event are recorded');
select ok((select last_seen_at is not null from public.devices where id=current_setting('test.device_one')::uuid),'authenticated scan updates device last-seen timestamp');
select is((select count(*)::integer from public.device_scan_requests where device_id=current_setting('test.device_one')::uuid),6,'all device scan outcomes are cached once');
select is(has_function_privilege('authenticated','public.provision_device(uuid,text,text,uuid,text,uuid)','EXECUTE'),false,'browser roles cannot provision devices');
select is(has_function_privilege('service_role','public.rotate_device_credential(uuid,uuid,text,uuid)','EXECUTE'),true,'service role can rotate device credentials');
select is(has_function_privilege('authenticated','public.rotate_device_credential(uuid,uuid,text,uuid)','EXECUTE'),false,'browser roles cannot rotate device credentials');
select is(has_table_privilege('authenticated','public.devices','SELECT'),true,'authenticated users have RLS-scoped device read access');
select is(has_table_privilege('authenticated','public.devices','INSERT'),false,'browser roles cannot insert devices');
select is(has_table_privilege('authenticated','public.device_credentials','SELECT'),false,'browser roles cannot read device credential hashes');
select is(has_table_privilege('authenticated','public.device_admin_rate_limits','SELECT'),false,'browser roles cannot inspect device rate limits');
select is(public.consume_device_admin_rate_limit(current_setting('test.device_institution')::uuid,'81000000-0000-4000-8000-000000000001',2),true,'first device admin operation is allowed');
select is(public.consume_device_admin_rate_limit(current_setting('test.device_institution')::uuid,'81000000-0000-4000-8000-000000000001',2),true,'second device admin operation is allowed');
select is(public.consume_device_admin_rate_limit(current_setting('test.device_institution')::uuid,'81000000-0000-4000-8000-000000000001',2),false,'device admin operation beyond limit is rejected');
select is((select count(*)::integer from public.device_credentials),3,'one active credential is created per provisioned device');

set local role authenticated;
select set_config('request.jwt.claim.sub','83000000-0000-4000-8000-000000000003',true);
select set_config('request.jwt.claims','{"sub":"83000000-0000-4000-8000-000000000003","role":"authenticated","aal":"aal1","app_metadata":{}}',true);
select is((select count(*)::integer from public.devices),3,'operator can read institution devices');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','82000000-0000-4000-8000-000000000002',true);
select set_config('request.jwt.claims','{"sub":"82000000-0000-4000-8000-000000000002","role":"authenticated","aal":"aal1","app_metadata":{}}',true);
select is((select count(*)::integer from public.devices),1,'faculty sees only devices assigned to their class');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','84000000-0000-4000-8000-000000000004',true);
select set_config('request.jwt.claims','{"sub":"84000000-0000-4000-8000-000000000004","role":"authenticated","aal":"aal1","app_metadata":{}}',true);
select is((select count(*)::integer from public.devices),3,'auditor can read institution devices');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','81000000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"sub":"81000000-0000-4000-8000-000000000001","role":"authenticated","aal":"aal1","app_metadata":{}}',true);
select is((select count(*)::integer from public.devices),0,'owner without AAL2 cannot read privileged device data');
reset role;

set local role service_role;
select is((public.rotate_device_credential(current_setting('test.device_institution')::uuid,current_setting('test.device_one')::uuid,'dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd','81000000-0000-4000-8000-000000000001')->>'status'),'accepted','device credential rotation succeeds');
select is((select credential_version from public.devices where id=current_setting('test.device_one')::uuid),2,'rotation increments credential version');
select is((select count(*)::integer from public.device_credentials where device_id=current_setting('test.device_one')::uuid and status='revoked'),1,'rotation revokes the previous credential');
select is((select count(*)::integer from public.device_credentials where device_id=current_setting('test.device_one')::uuid and status='active'),1,'rotation leaves exactly one active credential');
select is((public.revoke_device(current_setting('test.device_institution')::uuid,current_setting('test.device_one')::uuid,'Reader reported lost by institution','81000000-0000-4000-8000-000000000001')->>'status'),'accepted','device revocation succeeds');
select is((select status from public.devices where id=current_setting('test.device_one')::uuid),'revoked','revocation disables the device');
select is((select count(*)::integer from public.device_credentials where device_id=current_setting('test.device_one')::uuid and status='active'),0,'revocation removes all active device credentials');
select is((public.rotate_device_credential(current_setting('test.device_institution')::uuid,current_setting('test.device_one')::uuid,'eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee','81000000-0000-4000-8000-000000000001')->>'status'),'not_found','revoked device cannot rotate its credential');
select is((public.provision_device(current_setting('test.device_institution')::uuid,'NODE-02','Duplicate Code','85000000-0000-4000-8000-000000000005','ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff','81000000-0000-4000-8000-000000000001')->>'status'),'duplicate','duplicate device code is rejected');
select is((select count(*)::integer from public.audit_events where institution_id=current_setting('test.device_institution')::uuid and actor_user_id='81000000-0000-4000-8000-000000000001' and action='device.credential.rotate'),1,'credential rotation is attributed to the administrator');
reset role;

select * from finish();
rollback;
