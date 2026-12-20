import {useState,type FormEvent} from "react";
import {Building2,LogOut,ShieldCheck} from "lucide-react";
import {useAuth} from "../../lib/auth/AuthProvider";
import {supabase} from "../../lib/supabase/client";
import {MfaGate} from "./MfaGate";

function slugify(value:string){
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,63);
}

function InstitutionBootstrapForm(){
  const {refreshMemberships,signOut}=useAuth();
  const [name,setName]=useState("");
  const [slug,setSlug]=useState("");
  const [slugEdited,setSlugEdited]=useState(false);
  const [timezone,setTimezone]=useState("Asia/Kolkata");
  const [busy,setBusy]=useState(false);
  const [created,setCreated]=useState(false);
  const [error,setError]=useState("");

  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(!supabase){setError("The hosted database is not configured.");return;}
    setBusy(true);
    setError("");
    try{
      const {error:rpcError}=await supabase.rpc("create_institution_with_owner",{
        _name:name.trim(),
        _slug:slug.trim(),
        _timezone:timezone.trim()||"Asia/Kolkata",
      });
      if(rpcError){
        const message=rpcError.message.toLowerCase();
        if(message.includes("duplicate")||message.includes("unique"))setError("That workspace URL is already in use. Choose a different URL.");
        else if(message.includes("not authorised")||message.includes("not authorized")||message.includes("aal2")||rpcError.code==="42501")setError("This account is not approved for owner setup, or MFA verification has expired.");
        else if(message.includes("invalid institution name"))setError("Enter an institution name between 2 and 120 characters.");
        else if(message.includes("invalid institution slug"))setError("Use a workspace URL with lowercase letters, numbers and single hyphens.");
        else if(message.includes("timezone"))setError("Enter a valid IANA timezone, such as Asia/Kolkata or UTC.");
        else setError("The workspace could not be created. Check the details and try again.");
        return;
      }
      setCreated(true);
      refreshMemberships();
    }catch{
      setError("The workspace could not be created because the server could not be reached.");
    }finally{
      setBusy(false);
    }
  }

  const validSlug=/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
  return <main className="auth-screen">
    <section className="auth-card" aria-labelledby="bootstrap-title">
      <div className="auth-brand"><span className="brand-mark">a.</span><span>attendly</span></div>
      <div className="auth-icon"><Building2 size={22}/></div>
      <p className="eyebrow">FIRST-TIME SETUP</p>
      <h1 id="bootstrap-title">Create your institution.</h1>
      <p className="auth-description">Your account is approved to establish the first Attendly workspace. This action creates your owner membership and is protected by authenticator MFA.</p>
      <form onSubmit={submit}>
        <label htmlFor="institution-name">Institution name</label>
        <div className="auth-input"><input id="institution-name" autoComplete="organization" maxLength={120} minLength={2} required value={name} onChange={event=>{const next=event.target.value;setName(next);if(!slugEdited)setSlug(slugify(next));}} placeholder="e.g. Northstar Institute"/></div>
        <label htmlFor="institution-slug" style={{marginTop:16}}>Workspace URL slug</label>
        <div className="auth-input"><input id="institution-slug" autoComplete="off" maxLength={63} minLength={2} pattern="[a-z0-9]+(-[a-z0-9]+)*" required value={slug} onChange={event=>{setSlugEdited(true);setSlug(event.target.value.toLowerCase());}} placeholder="northstar-institute"/></div>
        <label htmlFor="institution-timezone" style={{marginTop:16}}>Institution timezone</label>
        <div className="auth-input"><input id="institution-timezone" autoComplete="off" maxLength={64} required value={timezone} onChange={event=>setTimezone(event.target.value)} placeholder="Asia/Kolkata"/></div>
        <button className="button button-primary auth-submit" disabled={busy||created||name.trim().length<2||!validSlug}>{busy?"Creating workspace…":"Create institution"}</button>
      </form>
      {error&&<p className="auth-error" role="alert">{error}</p>}
      {created&&<p className="auth-feedback" role="status">Institution created. Loading your owner workspace…</p>}
      <p className="auth-footnote">Your institution is created through the protected database function. No direct database writes or role bypasses are used.</p>
      <button className="button button-secondary auth-submit" onClick={()=>void signOut()}><LogOut size={16}/> Sign out</button>
    </section>
  </main>;
}

export function AccessPendingPage(){
  const {user,signOut}=useAuth();
  const canCreateInstitution=user?.app_metadata?.can_create_institution===true;
  if(canCreateInstitution)return <MfaGate forceRequired><InstitutionBootstrapForm/></MfaGate>;
  return <main className="auth-screen">
    <section className="auth-card" aria-labelledby="pending-title">
      <div className="auth-brand"><span className="brand-mark">a.</span><span>attendly</span></div>
      <div className="auth-icon"><ShieldCheck size={22}/></div>
      <p className="eyebrow">ACCOUNT VERIFIED</p>
      <h1 id="pending-title">Workspace access pending.</h1>
      <p className="auth-description">You're signed in as <strong>{user?.email}</strong>, but this account has no active institution membership. Ask your institution administrator to send or activate an invitation.</p>
      <button className="button button-secondary auth-submit" onClick={()=>void signOut()}><LogOut size={16}/> Sign out</button>
      <p className="auth-footnote">No institution data is available until an active membership is assigned.</p>
    </section>
  </main>;
}
