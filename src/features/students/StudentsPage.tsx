import {useEffect,useMemo,useState,type FormEvent} from "react";
import {Archive,Plus,RefreshCw,Search,Users} from "lucide-react";
import {useAuth} from "../../lib/auth/AuthProvider";
import {can} from "../../lib/auth/permissions";
import {supabase} from "../../lib/supabase/client";
import {RfidCredentialManager} from "./RfidCredentialManager";

type StudentRow={id:string;student_number:string;full_name:string;class_id:string|null;status:"active"|"inactive"|"archived";created_at:string;classes:{name:string;division:string}|null};
type ClassOption={id:string;name:string;division:string;status:string};

export function StudentsPage(){
  const {activeMembership,user}=useAuth();
  const [rows,setRows]=useState<StudentRow[]>([]);
  const [classes,setClasses]=useState<ClassOption[]>([]);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState("");
  const [query,setQuery]=useState("");
  const [showForm,setShowForm]=useState(false);
  const [selectedStudent,setSelectedStudent]=useState<StudentRow|null>(null);
  const canWrite=can(activeMembership?.role,"students:write");
  const canManageRfid=can(activeMembership?.role,"rfid:manage");

  async function loadRecords(){
    if(!supabase||!activeMembership){setLoading(false);return;}
    setLoading(true);setError("");
    const [studentResult,classResult]=await Promise.all([
      supabase.from("students").select("id,student_number,full_name,class_id,status,created_at,classes(name,division)").eq("institution_id",activeMembership.institution_id).order("full_name"),
      supabase.from("classes").select("id,name,division,status").eq("institution_id",activeMembership.institution_id).eq("status","active").order("name")
    ]);
    if(studentResult.error||classResult.error){setError("Student records could not be loaded. Check your access and try again.");setRows([]);setClasses([]);}
    else{setRows((studentResult.data??[]) as unknown as StudentRow[]);setClasses((classResult.data??[]) as ClassOption[]);}
    setLoading(false);
  }

  useEffect(()=>{let alive=true;const run=async()=>{if(!supabase||!activeMembership){setLoading(false);return;}setLoading(true);const [s,c]=await Promise.all([supabase.from("students").select("id,student_number,full_name,class_id,status,created_at,classes(name,division)").eq("institution_id",activeMembership.institution_id).order("full_name"),supabase.from("classes").select("id,name,division,status").eq("institution_id",activeMembership.institution_id).eq("status","active").order("name")]);if(!alive)return;if(s.error||c.error){setError("Student records could not be loaded. Check your access and try again.");setRows([]);setClasses([]);}else{setRows((s.data??[]) as unknown as StudentRow[]);setClasses((c.data??[]) as ClassOption[]);}setLoading(false);};void run();return()=>{alive=false;};},[activeMembership?.institution_id]);

  const filtered=useMemo(()=>{const term=query.trim().toLowerCase();if(!term)return rows;return rows.filter(s=>s.full_name.toLowerCase().includes(term)||s.student_number.toLowerCase().includes(term)||(s.classes?.name??"").toLowerCase().includes(term));},[rows,query]);

  async function createStudent(event:FormEvent<HTMLFormElement>){
    event.preventDefault();if(!supabase||!activeMembership||!user||!canWrite)return;
    const formElement=event.currentTarget;const form=new FormData(formElement);const studentNumber=String(form.get("student_number")??"").trim();const fullName=String(form.get("full_name")??"").trim();const classId=String(form.get("class_id")??"")||null;
    if(!studentNumber||!fullName){setError("Student name and student number are required.");return;}
    setSaving(true);setError("");
    const {error:insertError}=await supabase.from("students").insert({institution_id:activeMembership.institution_id,student_number:studentNumber,full_name:fullName,class_id:classId,created_by:user.id});
    setSaving(false);
    if(insertError){setError(insertError.code==="23505"?"That student number already exists in this institution.":"Student could not be created. Check the details and your permissions.");return;}
    setShowForm(false);formElement.reset();await loadRecords();
  }

  async function toggleStatus(student:StudentRow){
    if(!supabase||!canWrite||!activeMembership)return;setError("");
    const next=student.status==="active"?"inactive":"active";
    const {error:updateError}=await supabase.from("students").update({status:next,archived_at:null}).eq("id",student.id).eq("institution_id",activeMembership.institution_id);
    if(updateError){setError("Student status could not be updated.");return;}await loadRecords();
  }

  if(!supabase)return <section className="records-page"><div className="records-heading"><div><div className="eyebrow">CORE RECORDS</div><h1>Students</h1><p>Manage institution student records and class membership.</p></div></div><div className="records-notice">Connect the development Supabase environment to load real records. No sample students are shown here.</div></section>;

  return <section className="records-page">
    <div className="records-heading"><div><div className="eyebrow">CORE RECORDS</div><h1>Students</h1><p>Manage student identities and their academic class placement.</p></div>{canWrite&&<button className="button button-primary" onClick={()=>setShowForm(v=>!v)}><Plus size={16}/>{showForm?"Close form":"Add student"}</button>}</div>
    <div className="records-toolbar"><label className="records-search"><Search size={16}/><span className="sr-only">Search students</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search name, student number or class"/></label><div className="records-summary"><Users size={15}/><strong>{rows.length}</strong><span>{rows.length===1?"student":"students"}</span></div><button className="button button-secondary" onClick={()=>void loadRecords()} disabled={loading}><RefreshCw size={15}/>Refresh</button></div>
    {showForm&&canWrite&&<form className="records-form" onSubmit={createStudent}><div className="records-form-heading"><div><strong>New student</strong><p>Student numbers must be unique within this institution.</p></div></div><div className="records-form-grid"><label className="records-field">Full name<input name="full_name" required maxLength={160} autoComplete="name" placeholder="Student full name"/></label><label className="records-field">Student number<input name="student_number" required maxLength={40} placeholder="e.g. CSE-2026-001"/></label><label className="records-field">Class<select name="class_id" defaultValue=""><option value="">Not assigned yet</option>{classes.map(c=><option key={c.id} value={c.id}>{c.name}{c.division?" · "+c.division:""}</option>)}</select></label></div><div className="records-form-actions"><button type="button" className="button button-secondary" onClick={()=>setShowForm(false)}>Cancel</button><button className="button button-primary" disabled={saving}>{saving?"Saving…":"Create student"}</button></div></form>}
    {error&&<div className="records-error" role="alert">{error}</div>}
    <div className="records-table-wrap"><table className="records-table"><thead><tr><th>STUDENT</th><th>STUDENT NUMBER</th><th>CLASS</th><th>STATUS</th>{(canWrite||canManageRfid)&&<th>ACTION</th>}</tr></thead><tbody>{loading?<tr><td colSpan={(canWrite||canManageRfid)?5:4} className="records-state">Loading student records…</td></tr>:filtered.length===0?<tr><td colSpan={canWrite?5:4} className="records-state">{rows.length===0?"No student records yet. Add the first student when you're ready.":"No students match that search."}</td></tr>:filtered.map(student=><tr key={student.id}><td><strong className="records-person">{student.full_name}</strong></td><td><span className="records-mono">{student.student_number}</span></td><td>{student.classes?student.classes.name+(student.classes.division?" · "+student.classes.division:""):"Unassigned"}</td><td><span className={"records-status records-status--"+student.status}>{student.status}</span></td>{(canWrite||canManageRfid)&&<td className="records-row-actions">{canManageRfid&&<button className="records-action" onClick={()=>setSelectedStudent(student)}>Manage RFID</button>}{canWrite&&<button className="records-action" onClick={()=>void toggleStatus(student)} disabled={student.status==="archived"}>{student.status==="active"?"Deactivate":"Reactivate"}</button>}</td>}</tr>)}</tbody></table></div>
    <p className="records-footnote"><Archive size={13}/> Records are deactivated rather than deleted so attendance history can remain attributable.</p>
    {selectedStudent&&canManageRfid&&<RfidCredentialManager student={selectedStudent} onClose={()=>setSelectedStudent(null)}/>}
  </section>;
}
