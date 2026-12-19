import {useEffect,useState,type FormEvent} from "react";
import {UserPlus,UserRoundX} from "lucide-react";
import {useAuth} from "../../lib/auth/AuthProvider";
import {supabase} from "../../lib/supabase/client";

type ClassOption={id:string;name:string;division:string;status:string};
type FacultyOption={user_id:string;display_name:string};
type Assignment={id:string;class_id:string;user_id:string;valid_from:string;valid_to:string|null};

export function FacultyAssignmentsPanel({classes}:{classes:ClassOption[]}){
  const {activeMembership,user}=useAuth();
  const [faculty,setFaculty]=useState<FacultyOption[]>([]);
  const [assignments,setAssignments]=useState<Assignment[]>([]);
  const [classId,setClassId]=useState("");
  const [userId,setUserId]=useState("");
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState("");
  const activeClasses=classes.filter(c=>c.status==="active");

  async function loadAssignments(){
    if(!supabase||!activeMembership){setLoading(false);return;}
    setLoading(true);setError("");
    const [membershipsResult,assignmentsResult]=await Promise.all([
      supabase.from("memberships").select("user_id").eq("institution_id",activeMembership.institution_id).eq("role","faculty").eq("status","active"),
      supabase.from("faculty_class_assignments").select("id,class_id,user_id,valid_from,valid_to").eq("institution_id",activeMembership.institution_id).is("valid_to",null).order("valid_from",{ascending:false})
    ]);
    if(membershipsResult.error||assignmentsResult.error){setError("Faculty assignments could not be loaded. Check administrator access.");setFaculty([]);setAssignments([]);setLoading(false);return;}
    const memberIds=(membershipsResult.data??[]).map(m=>m.user_id);
    const profilesResult=memberIds.length?await supabase.from("profiles").select("id,display_name").in("id",memberIds):{data:[],error:null};
    if(profilesResult.error){setError("Faculty profile names could not be loaded. Check administrator MFA.");setFaculty([]);setAssignments([]);}
    else{
      const names=new Map<string,string>((profilesResult.data??[]).map(p=>[p.id,p.display_name] as [string,string]));
      setFaculty(memberIds.map(id=>({user_id:id,display_name:names.get(id)||"Faculty member"})));
      setAssignments((assignmentsResult.data??[]) as Assignment[]);
    }
    setLoading(false);
  }

  useEffect(()=>{let alive=true;const run=async()=>{if(!supabase||!activeMembership){setLoading(false);return;}setLoading(true);const [m,a]=await Promise.all([supabase.from("memberships").select("user_id").eq("institution_id",activeMembership.institution_id).eq("role","faculty").eq("status","active"),supabase.from("faculty_class_assignments").select("id,class_id,user_id,valid_from,valid_to").eq("institution_id",activeMembership.institution_id).is("valid_to",null).order("valid_from",{ascending:false})]);if(!alive)return;if(m.error||a.error){setError("Faculty assignments could not be loaded. Check administrator access.");setLoading(false);return;}const ids=(m.data??[]).map(x=>x.user_id);const p=ids.length?await supabase.from("profiles").select("id,display_name").in("id",ids):{data:[],error:null};if(!alive)return;if(p.error){setError("Faculty profile names could not be loaded. Check administrator MFA.");}else{const names=new Map<string,string>((p.data??[]).map(x=>[x.id,x.display_name] as [string,string]));setFaculty(ids.map(id=>({user_id:id,display_name:names.get(id)||"Faculty member"})));setAssignments((a.data??[]) as Assignment[]);}setLoading(false);};void run();return()=>{alive=false;};},[activeMembership?.institution_id]);

  async function assignFaculty(event:FormEvent<HTMLFormElement>){
    event.preventDefault();if(!supabase||!activeMembership||!user||!classId||!userId)return;
    setSaving(true);setError("");
    const {error:insertError}=await supabase.from("faculty_class_assignments").insert({institution_id:activeMembership.institution_id,class_id:classId,user_id:userId,created_by:user.id});
    setSaving(false);
    if(insertError){setError(insertError.code==="23514"?"Only active faculty members can be assigned.":"Assignment could not be created. Check that the faculty member is not already assigned.");return;}
    setClassId("");setUserId("");await loadAssignments();
  }

  async function revokeAssignment(assignment:Assignment){
    if(!supabase||!activeMembership)return;setError("");
    const timezone=activeMembership.institutions?.timezone||"Asia/Kolkata";
    const today=new Date().toLocaleDateString("en-CA",{timeZone:timezone});
    const {error:updateError}=await supabase.from("faculty_class_assignments").update({valid_to:today}).eq("id",assignment.id).eq("institution_id",activeMembership.institution_id);
    if(updateError){setError("Faculty assignment could not be ended.");return;}await loadAssignments();
  }

  const className=(id:string)=>{const row=classes.find(c=>c.id===id);return row?row.name+(row.division?" · "+row.division:""):"Class unavailable";};
  const facultyName=(id:string)=>faculty.find(f=>f.user_id===id)?.display_name||"Faculty member";

  return <section className="records-subsection">
    <div className="records-subsection-heading"><div><h2>Faculty assignments</h2><p>Assign active faculty members to the classes they teach.</p></div></div>
    <form className="records-form records-form--compact" onSubmit={assignFaculty}><div className="records-form-grid records-form-grid--three"><label className="records-field">Class<select value={classId} onChange={e=>setClassId(e.target.value)} required><option value="">Choose class</option>{activeClasses.map(c=><option key={c.id} value={c.id}>{c.name}{c.division?" · "+c.division:""}</option>)}</select></label><label className="records-field">Faculty member<select value={userId} onChange={e=>setUserId(e.target.value)} required><option value="">Choose faculty</option>{faculty.map(f=><option key={f.user_id} value={f.user_id}>{f.display_name}</option>)}</select></label><div className="records-field records-field--action"><span>Access scope</span><div className="records-scope-note">Assigned class only</div></div></div><div className="records-form-actions"><button className="button button-primary" disabled={saving||!classId||!userId||faculty.length===0}><UserPlus size={15}/>{saving?"Assigning…":"Assign faculty"}</button></div></form>
    {error&&<div className="records-error" role="alert">{error}</div>}
    <div className="records-table-wrap"><table className="records-table"><thead><tr><th>CLASS</th><th>FACULTY MEMBER</th><th>START DATE</th><th>ACTION</th></tr></thead><tbody>{loading?<tr><td colSpan={4} className="records-state">Loading assignments…</td></tr>:assignments.length===0?<tr><td colSpan={4} className="records-state">No active faculty assignments yet.</td></tr>:assignments.map(a=><tr key={a.id}><td><strong className="records-person">{className(a.class_id)}</strong></td><td>{facultyName(a.user_id)}</td><td>{a.valid_from}</td><td><button type="button" className="records-action" onClick={()=>void revokeAssignment(a)}><UserRoundX size={13}/> End assignment</button></td></tr>)}</tbody></table></div>
    {faculty.length===0&&!loading&&<p className="records-footnote">No active faculty memberships are available to assign. Invite or activate faculty first.</p>}
  </section>;
}
