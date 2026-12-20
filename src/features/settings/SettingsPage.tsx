import {useEffect,useState,type FormEvent} from "react";
import {Building2,Save} from "lucide-react";
import {useAuth} from "../../lib/auth/AuthProvider";
import {supabase} from "../../lib/supabase/client";
import "../team/team-settings.css";

type InstitutionSettings={name:string;slug:string;timezone:string};

export function SettingsPage(){
  const {activeMembership,refreshMemberships}=useAuth();
  const institutionId=activeMembership?.institution_id;
  const [settings,setSettings]=useState<InstitutionSettings>({name:"",slug:"",timezone:"Asia/Kolkata"});
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState("");
  const [success,setSuccess]=useState("");

  useEffect(()=>{
    let alive=true;
    const load=async()=>{
      if(!supabase||!institutionId){setLoading(false);return;}
      setLoading(true);
      const {data,error:loadError}=await supabase.from("institutions").select("name,slug,timezone").eq("id",institutionId).single();
      if(!alive)return;
      if(loadError)setError("Institution settings could not be loaded.");
      else setSettings(data as InstitutionSettings);
      setLoading(false);
    };
    void load();
    return()=>{alive=false;};
  },[institutionId]);

  async function save(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(!supabase||!institutionId)return;
    setSaving(true);setError("");setSuccess("");
    const {error:saveError}=await supabase.rpc("update_institution_settings",{
      _institution_id:institutionId,
      _name:settings.name.trim(),
      _timezone:settings.timezone.trim(),
    });
    if(saveError){
      const message=saveError.message.toLowerCase();
      if(message.includes("timezone"))setError("Enter a valid IANA timezone, such as Asia/Kolkata or UTC.");
      else if(message.includes("name"))setError("Institution name must contain between 2 and 120 characters.");
      else setError("Settings could not be saved. Confirm owner access and MFA verification.");
    }else{
      setSuccess("Institution settings saved and recorded in the audit log.");
      refreshMemberships();
    }
    setSaving(false);
  }

  return <section className="settings-page">
    <div className="settings-heading"><div className="eyebrow">INSTITUTION CONFIGURATION</div><h1>Settings</h1><p>Manage the institution identity and timezone used by attendance operations.</p></div>
    <section className="settings-panel">
      <h2><Building2 size={17}/> Institution details</h2>
      <p>Changes are validated and audited by the database. The workspace URL slug is permanent and cannot be edited here.</p>
      {loading?<p>Loading institution settings…</p>:<form className="settings-form" onSubmit={save}>
        <label><span>Institution name</span><input required minLength={2} maxLength={120} value={settings.name} onChange={event=>setSettings(value=>({...value,name:event.target.value}))}/></label>
        <label><span>Workspace URL slug</span><input readOnly value={settings.slug}/></label>
        <label><span>Institution timezone (IANA)</span><input required maxLength={64} value={settings.timezone} onChange={event=>setSettings(value=>({...value,timezone:event.target.value}))} placeholder="Asia/Kolkata"/></label>
        <div className="settings-note">Attendance dates, daily limits and report grouping use this timezone. Changing it affects future attendance-day calculations, not previously recorded timestamps.</div>
        <button className="button button-primary" disabled={saving||!settings.name.trim()||!settings.timezone.trim()}><Save size={16}/>{saving?"Saving…":"Save settings"}</button>
      </form>}
      {error&&<p className="settings-feedback settings-feedback--error" role="alert">{error}</p>}
      {success&&<p className="settings-feedback settings-feedback--success" role="status">{success}</p>}
    </section>
  </section>;
}
