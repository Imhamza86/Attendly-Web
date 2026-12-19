import {useEffect,useMemo,useState,type FormEvent} from "react";
import {BookOpen,Plus,RefreshCw,Search} from "lucide-react";
import {useAuth} from "../../lib/auth/AuthProvider";
import {can} from "../../lib/auth/permissions";
import {supabase} from "../../lib/supabase/client";
import {FacultyAssignmentsPanel} from "./FacultyAssignmentsPanel";

type ClassRow={id:string;name:string;division:string;academic_year:string;status:"active"|"archived";updated_at:string};

export function ClassesPage(){
  const {activeMembership}=useAuth();
  const [rows,setRows]=useState<ClassRow[]>([]);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState("");
  const [query,setQuery]=useState("");
  const [showForm,setShowForm]=useState(false);
  const [editingClass,setEditingClass]=useState<ClassRow|null>(null);
  const canWrite=can(activeMembership?.role,"classes:write");
  const institutionId=activeMembership?.institution_id;

  async function loadClasses(){
    if(!supabase||!activeMembership){setLoading(false);return;}
    setLoading(true);setError("");
    const {data,error:loadError}=await supabase.from("classes").select("id,name,division,academic_year,status,updated_at").eq("institution_id",activeMembership.institution_id).order("academic_year",{ascending:false}).order("name");
    if(loadError){setError("Classes could not be loaded. Check your access and try again.");setRows([]);}else setRows((data??[]) as ClassRow[]);
    setLoading(false);
  }
  useEffect(()=>{let alive=true;const run=async()=>{if(!supabase||!institutionId){setLoading(false);return;}setLoading(true);const {data,error:loadError}=await supabase.from("classes").select("id,name,division,academic_year,status,updated_at").eq("institution_id",institutionId).order("academic_year",{ascending:false}).order("name");if(!alive)return;if(loadError){setError("Classes could not be loaded. Check your access and try again.");setRows([]);}else setRows((data??[]) as ClassRow[]);setLoading(false);};void run();return()=>{alive=false;};},[institutionId]);
  const filtered=useMemo(()=>{const term=query.trim().toLowerCase();return term?rows.filter(c=>(c.name+" "+c.division+" "+c.academic_year).toLowerCase().includes(term)):rows;},[rows,query]);

  async function saveClass(event:FormEvent<HTMLFormElement>){
    event.preventDefault();if(!supabase||!activeMembership||!canWrite)return;
    const formElement=event.currentTarget;const form=new FormData(formElement);const name=String(form.get("name")??"").trim();const division=String(form.get("division")??"").trim();const academicYear=String(form.get("academic_year")??"").trim();
    if(!name||!academicYear){setError("Class name and academic year are required.");return;}
    setSaving(true);setError("");
    const saveError=editingClass
      ? (await supabase.from("classes").update({name,division,academic_year:academicYear}).eq("id",editingClass.id).eq("institution_id",activeMembership.institution_id)).error
      : (await supabase.from("classes").insert({institution_id:activeMembership.institution_id,name,division,academic_year:academicYear})).error;
    setSaving(false);
    if(saveError){setError(saveError.code==="23505"?"That class, division and academic year already exist.":"Class could not be saved. Check the details and your permissions.");return;}
    setShowForm(false);setEditingClass(null);formElement.reset();await loadClasses();
  }
  async function toggleStatus(row:ClassRow){
    if(!supabase||!canWrite||!activeMembership)return;const next=row.status==="active"?"archived":"active";setError("");
    const {error:updateError}=await supabase.from("classes").update({status:next}).eq("id",row.id).eq("institution_id",activeMembership.institution_id);
    if(updateError){setError("Class status could not be updated.");return;}await loadClasses();
  }

  if(!supabase)return <section className="records-page"><div className="records-heading"><div><div className="eyebrow">CORE RECORDS</div><h1>Classes &amp; sessions</h1><p>Organise academic classes, divisions and faculty assignments.</p></div></div><div className="records-notice">Connect the development Supabase environment to load real records. No sample classes are shown here.</div></section>;

  return <section className="records-page">
    <div className="records-heading"><div><div className="eyebrow">CORE RECORDS</div><h1>Classes &amp; sessions</h1><p>Organise academic classes and divisions by academic year.</p></div>{canWrite&&<button className="button button-primary" onClick={()=>{if(showForm){setShowForm(false);setEditingClass(null);}else{setEditingClass(null);setShowForm(true);}}}><Plus size={16}/>{showForm?"Close form":"Add class"}</button>}</div>
    <div className="records-toolbar"><label className="records-search"><Search size={16}/><span className="sr-only">Search classes</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search class, division or year"/></label><div className="records-summary"><BookOpen size={15}/><strong>{rows.length}</strong><span>{rows.length===1?"class":"classes"}</span></div><button className="button button-secondary" onClick={()=>void loadClasses()} disabled={loading}><RefreshCw size={15}/>Refresh</button></div>
    {showForm&&canWrite&&<form key={editingClass?.id??"new"} className="records-form" onSubmit={saveClass}><div className="records-form-heading"><div><strong>{editingClass?"Edit class":"New class"}</strong><p>Use one class per division and academic year.</p></div></div><div className="records-form-grid records-form-grid--three"><label className="records-field">Class name<input name="name" required maxLength={120} defaultValue={editingClass?.name??""} placeholder="e.g. Computer Science"/></label><label className="records-field">Division<input name="division" maxLength={40} defaultValue={editingClass?.division??""} placeholder="e.g. A"/></label><label className="records-field">Academic year<input name="academic_year" required pattern="[0-9]{4}(-[0-9]{4})?" defaultValue={editingClass?.academic_year??""} placeholder="2026-2027"/></label></div><div className="records-form-actions"><button type="button" className="button button-secondary" onClick={()=>{setShowForm(false);setEditingClass(null);}}>Cancel</button><button className="button button-primary" disabled={saving}>{saving?"Saving…":editingClass?"Save changes":"Create class"}</button></div></form>}
    {error&&<div className="records-error" role="alert">{error}</div>}
    <div className="records-table-wrap"><table className="records-table"><thead><tr><th>CLASS</th><th>DIVISION</th><th>ACADEMIC YEAR</th><th>STATUS</th>{canWrite&&<th>ACTION</th>}</tr></thead><tbody>{loading?<tr><td colSpan={canWrite?5:4} className="records-state">Loading classes…</td></tr>:filtered.length===0?<tr><td colSpan={canWrite?5:4} className="records-state">{rows.length===0?"No classes yet. Create a class to start organising student records.":"No classes match that search."}</td></tr>:filtered.map(row=><tr key={row.id}><td><strong className="records-person">{row.name}</strong></td><td>{row.division||"—"}</td><td>{row.academic_year}</td><td><span className={"records-status records-status--"+row.status}>{row.status}</span></td>{canWrite&&<td className="records-row-actions"><button className="records-action" onClick={()=>{setEditingClass(row);setShowForm(true);}}>Edit</button><button className="records-action" onClick={()=>void toggleStatus(row)}>{row.status==="active"?"Archive":"Reactivate"}</button></td>}</tr>)}</tbody></table></div>
    <p className="records-footnote">Classes are archived, not deleted. Existing student and attendance history remains linked to its original class.</p>
    {canWrite&&<FacultyAssignmentsPanel classes={rows}/> }
  </section>;
}
