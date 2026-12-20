import {useEffect,useState} from "react";
import {Mail,RefreshCw,Shield,UserPlus,Users} from "lucide-react";
import {useAuth} from "../../lib/auth/AuthProvider";
import {supabase} from "../../lib/supabase/client";
import "./team-settings.css";

type MemberRow={
  membership_id:string;
  user_id:string;
  email:string;
  display_name:string;
  role:"owner"|"admin"|"faculty"|"operator"|"auditor";
  status:"active"|"invited"|"suspended";
  created_at:string;
};

const roleLabels:Record<MemberRow["role"],string>={owner:"Owner",admin:"Administrator",faculty:"Faculty",operator:"Operator",auditor:"Auditor"};
const dateLabel=(value:string)=>new Intl.DateTimeFormat(undefined,{dateStyle:"medium"}).format(new Date(value));

export function TeamPage(){
  const {activeMembership,user}=useAuth();
  const institutionId=activeMembership?.institution_id;
  const actorRole=activeMembership?.role;
  const [members,setMembers]=useState<MemberRow[]>([]);
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [savingId,setSavingId]=useState<string|null>(null);
  const [email,setEmail]=useState("");
  const [inviteRole,setInviteRole]=useState<"admin"|"faculty"|"operator"|"auditor">("faculty");
  const [refreshKey,setRefreshKey]=useState(0);
  const [error,setError]=useState("");
  const [success,setSuccess]=useState("");

  useEffect(()=>{
    let alive=true;
    const load=async()=>{
      if(!supabase||!institutionId){setMembers([]);setLoading(false);return;}
      setLoading(true);
      const {data,error:loadError}=await supabase.rpc("get_institution_member_directory",{_institution_id:institutionId});
      if(!alive)return;
      if(loadError){setError("The member directory could not be loaded. Confirm your institution access and MFA session.");setMembers([]);}
      else{setMembers((data??[]) as MemberRow[]);setError("");}
      setLoading(false);
    };
    void load();
    return()=>{alive=false;};
  },[institutionId,refreshKey]);

  const assignableRoles=actorRole==="owner"?["admin","faculty","operator","auditor"] as const:["faculty","operator","auditor"] as const;

  async function inviteMember(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(!supabase||!institutionId)return;
    setBusy(true);setError("");setSuccess("");
    const {data,error:inviteError}=await supabase.functions.invoke("invite-member",{
      body:{institutionId,email:email.trim(),role:inviteRole},
    });
    if(inviteError){
      const detail=(data as {error?:string}|null)?.error;
      setError(detail??"Invitation could not be sent. Confirm the email, role and administrator MFA session.");
    }else{
      setSuccess((data as {message?:string}|null)?.message??"Invitation sent.");
      setEmail("");
      setRefreshKey(value=>value+1);
    }
    setBusy(false);
  }

  async function updateMember(member:MemberRow,change:{role?:MemberRow["role"];status?:MemberRow["status"]}){
    if(!supabase||!institutionId)return;
    setSavingId(member.membership_id);setError("");setSuccess("");
    const {error:updateError}=await supabase.rpc("manage_institution_membership",{
      _institution_id:institutionId,
      _membership_id:member.membership_id,
      _role:change.role??null,
      _status:change.status??null,
    });
    if(updateError)setError(updateError.message.includes("42501")?"This role or membership change is not permitted.":"The membership could not be updated.");
    else{setSuccess("Membership updated and recorded in the audit log.");setRefreshKey(value=>value+1);}
    setSavingId(null);
  }

  return <section className="team-page">
    <div className="team-heading"><div><div className="eyebrow">INSTITUTION ACCESS</div><h1>Team &amp; roles</h1><p>Invite staff and manage institution-scoped access. Every change is checked by the database and audited.</p></div><div className="team-count"><Users size={17}/><strong>{members.length}</strong><span>members</span></div></div>
    <section className="team-panel">
      <div className="team-panel-heading"><div><h2>Invite a team member</h2><p>Invited access activates after the recipient verifies their email.</p></div><Shield size={19}/></div>
      <form className="team-invite-form" onSubmit={inviteMember}>
        <label><span>Email address</span><div className="team-input"><Mail size={16}/><input type="email" required maxLength={254} value={email} onChange={event=>setEmail(event.target.value)} placeholder="name@institution.edu"/></div></label>
        <label><span>Institution role</span><select value={inviteRole} onChange={event=>setInviteRole(event.target.value as typeof inviteRole)}>{assignableRoles.map(role=><option key={role} value={role}>{roleLabels[role]}</option>)}</select></label>
        <button className="button button-primary" disabled={busy||!email.trim()}><UserPlus size={16}/>{busy?"Sending…":"Send invitation"}</button>
      </form>
      {error&&<p className="team-feedback team-feedback--error" role="alert">{error}</p>}
      {success&&<p className="team-feedback team-feedback--success" role="status">{success}</p>}
    </section>
    <section className="team-panel">
      <div className="team-panel-heading"><div><h2>Institution members</h2><p>Owners cannot be modified here. Administrators cannot promote or manage other administrators.</p></div><button className="button button-secondary" onClick={()=>setRefreshKey(value=>value+1)} disabled={loading}><RefreshCw size={15}/>Refresh</button></div>
      <div className="team-table-wrap"><table className="team-table"><thead><tr><th>MEMBER</th><th>ROLE</th><th>STATUS</th><th>ADDED</th><th>ACTIONS</th></tr></thead><tbody>
        {loading?<tr><td colSpan={5} className="team-empty">Loading institution members…</td></tr>
        :members.length===0?<tr><td colSpan={5} className="team-empty">No members found.</td></tr>
        :members.map(member=>{
          const isSelf=member.user_id===user?.id;
          const isOwner=member.role==="owner";
          const actorCannotManageAdmin=actorRole==="admin"&&member.role==="admin";
          const manageable=!isSelf&&!isOwner&&!actorCannotManageAdmin;
          const canChangeStatus=manageable&&(member.status==="active"||member.status==="suspended");
          const options=assignableRoles;
          return <tr key={member.membership_id}>
            <td><div className="team-member"><span className="team-avatar">{(member.display_name||member.email||"?").slice(0,1).toUpperCase()}</span><div><strong>{member.display_name||member.email||"Invited member"}</strong><span>{member.email}</span>{isSelf&&<small>YOU</small>}</div></div></td>
            <td><span className={"team-role team-role--"+member.role}>{roleLabels[member.role]}</span></td>
            <td><span className={"team-status team-status--"+member.status}>{member.status}</span></td>
            <td>{dateLabel(member.created_at)}</td>
            <td><div className="team-actions">
              {manageable&&<select aria-label={"Change role for "+member.email} value={member.role} disabled={savingId===member.membership_id} onChange={event=>void updateMember(member,{role:event.target.value as MemberRow["role"]})}>{options.map(role=><option key={role} value={role}>{roleLabels[role]}</option>)}</select>}
              {canChangeStatus&&<button className="team-action-link" disabled={savingId===member.membership_id} onClick={()=>void updateMember(member,{status:member.status==="active"?"suspended":"active"})}>{member.status==="active"?"Suspend":"Reactivate"}</button>}
              {savingId===member.membership_id&&<span className="team-saving">Saving…</span>}
              {!manageable&&<span className="team-locked">Protected</span>}
            </div></td>
          </tr>;
        })}
      </tbody></table></div>
      <p className="team-footnote">Role changes and suspension are performed through audited server-side functions. Invitation status is controlled by email verification.</p>
    </section>
  </section>;
}
