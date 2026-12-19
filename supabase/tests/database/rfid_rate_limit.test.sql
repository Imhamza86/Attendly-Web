begin;
create extension if not exists pgtap with schema extensions;
select plan(7);

insert into auth.users(id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
values ('61000000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000','authenticated','authenticated','rfid-rate-owner@test.invalid','',now(),'{"can_create_institution":true}','{}',now(),now())
on conflict(id) do nothing;
set local role authenticated;
select set_config('request.jwt.claim.sub','61000000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"sub":"61000000-0000-4000-8000-000000000001","role":"authenticated","aal":"aal2","app_metadata":{"can_create_institution":true}}',true);
select lives_ok($$select public.create_institution_with_owner('RFID Rate Limit Test','rfid-rate-limit-test','Asia/Kolkata')$$,'owner creates rate-limit institution');
reset role;
select set_config('test.rfid_institution',(select id::text from public.institutions where slug='rfid-rate-limit-test'),true);

select is(has_function_privilege('service_role','public.consume_rfid_credential_rate_limit(uuid,uuid,integer)','EXECUTE'),true,'service role can consume RFID rate limit');
select is(has_function_privilege('authenticated','public.consume_rfid_credential_rate_limit(uuid,uuid,integer)','EXECUTE'),false,'browser roles cannot consume RFID rate limit');
select is(has_table_privilege('authenticated','public.rfid_credential_rate_limits','SELECT'),false,'browser roles cannot inspect RFID rate limit state');
select is(public.consume_rfid_credential_rate_limit(current_setting('test.rfid_institution')::uuid,'61000000-0000-4000-8000-000000000001',2),true,'first credential operation is allowed');
select is(public.consume_rfid_credential_rate_limit(current_setting('test.rfid_institution')::uuid,'61000000-0000-4000-8000-000000000001',2),true,'second credential operation reaches limit');
select is(public.consume_rfid_credential_rate_limit(current_setting('test.rfid_institution')::uuid,'61000000-0000-4000-8000-000000000001',2),false,'operation beyond limit is rejected');

select * from finish();
rollback;
