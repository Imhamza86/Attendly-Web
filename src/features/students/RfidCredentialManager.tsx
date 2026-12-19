import {useEffect,useState,type FormEvent} from "react";
import {CreditCard,RefreshCw,ShieldCheck,X} from "lucide-react";
import {useAuth} from "../../lib/auth/AuthProvider";
import {supabase} from "../../lib/supabase/client";

type Credential={id:string;status:"active"|"revoked"|"lost";issued_at:string;revoked_at:string|null};
type StudentRef={id:string;full_name:string;student_number:string};

export function RfidCredentialManager({student,onClose}:{student:StudentRef;onClose:()=>void}){
  const {activeMembership}=useAuth();
  const [credentials,setCredentials]=useState<Credential[]>([]);
  const [uid,setUid]=useState("");
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const institutionId=activeMembership?.institution_id;

  async function loadCredentials(){
    if(!supabase||!activeMembership){setLoading(false);return;}
    setLoading(true);setError("");
    const {data,error:invokeError}=await supabase.functions.invoke("manage-rfid-credential",{body:{action:"list",institutionId:activeMembership.institution_id,studentId:student.id}});
    if(invokeError||data?.error){setError(typeof data?.error==="string"?data.error:"RFID management service is not deployed or configured yet.");setCredentials([]);}
    else setCredentials((data?.credentials??[]) as Credential[]);
    setLoading(false);
  }
  useEffect(()=>{let alive=true;const run=async()=>{if(!supabase||!institutionId){setLoading(false);return;}const {data,error:invokeError}=await supabase.functions.invoke("manage-rfid-credential",{body:{action:"list",institutionId,studentId:student.id}});if(!alive)return;if(invokeError||data?.error){setError(typeof data?.error==="string"?data.error:"RFID management service is not deployed or configured yet.");setCredentials([]);}else setCredentials((data?.credentials??[]) as Credential[]);setLoading(false);};void run();return()=>{alive=false;};},[institutionId,student.id]);

  async function issueCredential(event:FormEvent<HTMLFormElement>){
    event.preventDefault();if(!supabase||!activeMembership||!uid.trim())return;
    setSaving(true);setError("");setNotice("");
    const {data,error:invokeError}=await supabase.functions.invoke("manage-rfid-credential",{body:{action:"issue",institutionId:activeMembership.institution_id,studentId:student.id,uid:uid.trim()}});
    setSaving(false);
    if(invokeError||data?.error){setError(typeof data?.error==="string"?data.error:"Credential could not be issued. Check the RFID service configuration.");return;}
    setUid("");setNotice("RFID card issued. The raw card identifier was not stored.");await loadCredentials();
  }

  async function revokeCredential(credential:Credential){
    if(!supabase||!activeMembership||credential.status!=="active")return;
    if(!window.confirm("Revoke this RFID card? It will no longer be accepted for attendance."))return;
    setSaving(true);setError("");setNotice("");
    const {data,error:invokeError}=await supabase.functions.invoke("manage-rfid-credential",{body:{action:"revoke",institutionId:activeMembership.institution_id,credentialId:credential.id}});
    setSaving(false);
    if(invokeError||data?.error){setError(typeof data?.error==="string"?data.error:"Credential could not be revoked.");return;}
    setNotice("RFID card revoked.");await loadCredentials();
  }

  return <div className="rfid-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)onClose();}}>
    <section className="rfid-dialog" role="dialog" aria-modal="true" aria-labelledby="rfid-title">
      <div className="rfid-dialog-heading"><div><div className="eyebrow">CREDENTIAL MANAGEMENT</div><h2 id="rfid-title">{student.full_name}</h2><p>{student.student_number}</p></div><button type="button" className="icon-button" aria-label="Close RFID manager" onClick={onClose}><X size={18}/></button></div>
      <form className="rfid-issue-form" onSubmit={issueCredential}><label className="records-field">RFID card identifier<input type="password" value={uid} onChange={e=>setUid(e.target.value)} autoComplete="off" autoCapitalize="characters" maxLength={32} placeholder="Scan or enter card UID" required/><small>Card identifiers are HMAC-fingerprinted on the server. The raw UID is never stored.</small></label><button className="button button-primary" disabled={saving||!uid.trim()}><CreditCard size={15}/>{saving?"Working…":"Issue card"}</button></form>
      {error&&<div className="records-error" role="alert">{error}</div>}{notice&&<div className="records-notice" role="status">{notice}</div>}
      <div className="rfid-list-heading"><strong>Card history</strong><button type="button" className="records-action" onClick={()=>void loadCredentials()} disabled={loading}><RefreshCw size={13}/> Refresh</button></div>
      <div className="rfid-credential-list">{loading?<p role="status">Loading card history…</p>:credentials.length===0?<p>No RFID cards have been issued to this student.</p>:credentials.map(card=><div className="rfid-credential-row" key={card.id}><span className="rfid-card-icon"><CreditCard size={17}/></span><span className="rfid-card-copy"><strong>{card.status==="active"?"Active card":"Card history"}</strong><small>Issued {new Date(card.issued_at).toLocaleDateString()}</small></span><span className={"records-status records-status--"+(card.status==="active"?"active":"inactive")}>{card.status}</span>{card.status==="active"&&<button type="button" className="records-action" disabled={saving} onClick={()=>void revokeCredential(card)}>Revoke</button>}</div>)}</div>
      <p className="records-footnote"><ShieldCheck size={13}/> Only credential status and issue dates are returned to the browser; fingerprints remain server-only.</p>
    </section>
  </div>;
}
