import{createClient}from"@supabase/supabase-js";const url=import.meta.env.VITE_SUPABASE_URL?.trim(),key=import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();export const isSupabaseConfigured=Boolean(url&&key);
/** PKCE verifier must survive the email-link tab handoff; localStorage lets the callback tab exchange the code. Tokens remain JS-readable, so XSS prevention is essential. */
export const supabase=isSupabaseConfigured?createClient(url!,key!,{auth:{flowType:"pkce",persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storage:window.localStorage}}):null;
