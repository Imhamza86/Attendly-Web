import {useEffect,useMemo,useState,type ChangeEvent,type FormEvent} from "react";
import {Archive,FileUp,Plus,RefreshCw,Search,Users} from "lucide-react";
import {useAuth} from "../../lib/auth/AuthProvider";
import {can} from "../../lib/auth/permissions";
import {supabase} from "../../lib/supabase/client";
import {RfidCredentialManager} from "./RfidCredentialManager";
import {previewStudentCsv,type StudentImportPreview} from "./studentCsvImport";

type StudentRow={id:string;student_number:string;full_name:string;class_id:string|null;status:"active"|"inactive"|"archived";created_at:string;classes:{name:string;division:string}|null};
type ClassOption={id:string;name:string;division:string;academic_year:string;status:string};

export function StudentsPage(){
  const {activeMembership,user}=useAuth();
  const [rows,setRows]=useState<StudentRow[]>([]);
  const [classes,setClasses]=useState<ClassOption[]>([]);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState("");
  const [query,setQuery]=useState("");
  const [showForm,setShowForm]=useState(false);
  const [editingStudent,setEditingStudent]=useState<StudentRow|null>(null);
  const [showImport,setShowImport]=useState(false);
  const [preview,setPreview]=useState<StudentImportPreview|null>(null);
  const [importing,setImporting]=useState(false);
  const [notice,setNotice]=useState("");
  const [selectedStudent,setSelectedStudent]=useState<StudentRow|null>(null);
  const canWrite=can(activeMembership?.role,"students:write");
  const canManageRfid=can(activeMembership?.role,"rfid:manage");
  const institutionId=activeMembership?.institution_id;

  async function loadRecords(){
    if(!supabase||!activeMembership){setLoading(false);return;}
    setLoading(true);setError("");
    const [studentResult,classResult]=await Promise.all([
      supabase.from("students").select("id,student_number,full_name,class_id,status,created_at,classes(name,division)").eq("institution_id",activeMembership.institution_id).order("full_name"),
      supabase.from("classes").select("id,name,division,academic_year,status").eq("institution_id",activeMembership.institution_id).order("name")
    ]);
    if(studentResult.error||classResult.error){setError("Student records could not be loaded. Check your access and try again.");setRows([]);setClasses([]);}
    else{setRows((studentResult.data??[]) as unknown as StudentRow[]);setClasses((classResult.data??[]) as ClassOption[]);}
    setLoading(false);
  }

  useEffect(()=>{let alive=true;const run=async()=>{if(!supabase||!institutionId){setLoading(false);return;}setLoading(true);const [s,c]=await Promise.all([supabase.from("students").select("id,student_number,full_name,class_id,status,created_at,classes(name,division)").eq("institution_id",institutionId).order("full_name"),supabase.from("classes").select("id,name,division,academic_year,status").eq("institution_id",institutionId).order("name")]);if(!alive)return;if(s.error||c.error){setError("Student records could not be loaded. Check your access and try again.");setRows([]);setClasses([]);}else{setRows((s.data??[]) as unknown as StudentRow[]);setClasses((c.data??[]) as ClassOption[]);}setLoading(false);};void run();return()=>{alive=false;};},[institutionId]);

  const filtered=useMemo(()=>{const term=query.trim().toLowerCase();if(!term)return rows;return rows.filter(s=>s.full_name.toLowerCase().includes(term)||s.student_number.toLowerCase().includes(term)||(s.classes?.name??"").toLowerCase().includes(term));},[rows,query]);
  async function readCsvFile(event:ChangeEvent<HTMLInputElement>){
    const input=event.currentTarget;const file=input.files?.[0];if(!file)return;
    setError("");setNotice("");setPreview(null);
    if(!file.name.toLowerCase().endsWith(".csv")){setError("Choose a .csv file.");input.value="";return;}
    if(file.size>1_048_576){setError("CSV files must be 1 MB or smaller.");input.value="";return;}
    try{const csv=await file.text();const result=previewStudentCsv(csv,classes,rows.map(student=>student.student_number));setPreview(result);setShowImport(true);}
    catch{setError("The CSV file could not be read.");}
    input.value="";
  }

  async function importValidRows(){
    if(!supabase||!activeMembership||!user||!preview||preview.error)return;
    const validRows=preview.rows.filter(row=>row.errors.length===0);
    if(validRows.length===0)return;
    setImporting(true);setError("");setNotice("");
    const payload=validRows.map(row=>({institution_id:activeMembership.institution_id,student_number:row.studentNumber,full_name:row.fullName,class_id:row.classId,created_by:user.id}));
    const {error:importError}=await supabase.from("students").insert(payload);
    setImporting(false);
    if(importError){setError(importError.code==="23505"?"A student number changed after preview. No rows were imported; refresh and preview the file again.":"The import was rejected. No rows from this batch were saved.");return;}
    setNotice(validRows.length+" student records imported successfully.");setPreview(null);setShowImport(false);await loadRecords();
  }


  async function saveStudent(event:FormEvent<HTMLFormElement>){
    event.preventDefault();if(!supabase||!activeMembership||!user||!canWrite)return;
    const formElement=event.currentTarget;const form=new FormData(formElement);const studentNumber=String(form.get("student_number")??"").trim();const fullName=String(form.get("full_name")??"").trim();const classId=String(form.get("class_id")??"")||null;
    if(!studentNumber||!fullName){setError("Student name and student number are required.");return;}
    setSaving(true);setError("");
    const saveError=editingStudent
      ? (await supabase.from("students").update({student_number:studentNumber,full_name:fullName,class_id:classId}).eq("id",editingStudent.id).eq("institution_id",activeMembership.institution_id)).error
      : (await supabase.from("students").insert({institution_id:activeMembership.institution_id,student_number:studentNumber,full_name:fullName,class_id:classId,created_by:user.id})).error;
    setSaving(false);
    if(saveError){setError(saveError.code==="23505"?"That student number already exists in this institution.":"Student could not be saved. Check the details and your permissions.");return;}
    setShowForm(false);setEditingStudent(null);formElement.reset();setNotice(editingStudent?"Student details updated.":"Student created.");await loadRecords();
  }

  async function toggleStatus(student:StudentRow){
    if(!supabase||!canWrite||!activeMembership)return;setError("");
    const next=student.status==="active"?"inactive":"active";
    const {error:updateError}=await supabase.from("students").update({status:next,archived_at:null}).eq("id",student.id).eq("institution_id",activeMembership.institution_id);
    if(updateError){setError("Student status could not be updated.");return;}await loadRecords();
  }

  if(!supabase)return <section className="records-page"><div className="records-heading"><div><div className="eyebrow">CORE RECORDS</div><h1>Students</h1><p>Manage institution student records and class membership.</p></div></div><div className="records-notice">Connect the development Supabase environment to load real records. No sample students are shown here.</div></section>;

  return <section className="records-page">
    <div className="records-heading"><div><div className="eyebrow">CORE RECORDS</div><h1>Students</h1><p>Manage student identities and their academic class placement.</p></div>{canWrite&&<div className="records-heading-actions"><button className="button button-secondary" onClick={()=>{setShowImport(v=>!v);setPreview(null);}}><FileUp size={15}/>{showImport?"Close import":"Import CSV"}</button><button className="button button-primary" onClick={()=>{if(showForm){setShowForm(false);setEditingStudent(null);}else{setEditingStudent(null);setShowForm(true);}}}><Plus size={16}/>{showForm?"Close form":"Add student"}</button></div>}</div>
    <div className="records-toolbar"><label className="records-search"><Search size={16}/><span className="sr-only">Search students</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search name, student number or class"/></label><div className="records-summary"><Users size={15}/><strong>{rows.length}</strong><span>{rows.length===1?"student":"students"}</span></div><button className="button button-secondary" onClick={()=>void loadRecords()} disabled={loading}><RefreshCw size={15}/>Refresh</button></div>
    {showImport&&canWrite&&<div className="records-import"><div><strong>Import students from CSV</strong><p>Required columns: <code>student_number</code>, <code>full_name</code>. Optional class columns: <code>class_name</code>, <code>division</code>, <code>academic_year</code>. Class names must match an existing active class. Maximum 500 rows and 1 MB.</p></div><label className="records-field">Choose CSV file<input type="file" accept=".csv,text/csv" onChange={readCsvFile}/></label></div>}
    {preview&&<div className="records-import-preview"><div className="records-import-heading"><div><strong>Import preview</strong><p>{preview.error??(preview.rows.filter(row=>row.errors.length===0).length+" valid · "+preview.rows.filter(row=>row.errors.length>0).length+" invalid rows")}</p></div><button className="records-action" onClick={()=>setPreview(null)}>Close preview</button></div>{preview.error?<div className="records-error" role="alert">{preview.error}</div>:<><div className="records-table-wrap"><table className="records-table"><thead><tr><th>CSV ROW</th><th>STUDENT NUMBER</th><th>FULL NAME</th><th>CLASS</th><th>VALIDATION</th></tr></thead><tbody>{preview.rows.map(row=><tr key={row.line}><td>{row.line}</td><td><span className="records-mono">{row.studentNumber||"—"}</span></td><td>{row.fullName||"—"}</td><td>{row.classLabel}</td><td>{row.errors.length===0?<span className="records-status records-status--active">Ready</span>:<span className="records-import-errors">{row.errors.join(" ")}</span>}</td></tr>)}</tbody></table></div><div className="records-form-actions"><span className="records-footnote">Invalid rows are skipped. Valid rows are submitted in one atomic database insert.</span><button className="button button-primary" onClick={()=>void importValidRows()} disabled={importing||preview.rows.every(row=>row.errors.length>0)}>{importing?"Importing…":"Import "+preview.rows.filter(row=>row.errors.length===0).length+" valid rows"}</button></div></>}</div>}
    {notice&&<div className="records-notice" role="status">{notice}</div>}
    {showForm&&canWrite&&<form key={editingStudent?.id??"new"} className="records-form" onSubmit={saveStudent}><div className="records-form-heading"><div><strong>{editingStudent?"Edit student":"New student"}</strong><p>Student numbers must be unique within this institution.</p></div></div><div className="records-form-grid"><label className="records-field">Full name<input name="full_name" required maxLength={160} autoComplete="name" defaultValue={editingStudent?.full_name??""} placeholder="Student full name"/></label><label className="records-field">Student number<input name="student_number" required maxLength={40} defaultValue={editingStudent?.student_number??""} placeholder="e.g. CSE-2026-001"/></label><label className="records-field">Class<select name="class_id" defaultValue={editingStudent?.class_id??""}><option value="">Not assigned yet</option>{classes.filter(c=>c.status==="active"||editingStudent?.class_id===c.id).map(c=><option key={c.id} value={c.id}>{c.name}{c.division?" · "+c.division:""}{c.status==="archived"?" · archived":""}</option>)}</select></label></div><div className="records-form-actions"><button type="button" className="button button-secondary" onClick={()=>{setShowForm(false);setEditingStudent(null);}}>Cancel</button><button className="button button-primary" disabled={saving}>{saving?"Saving…":editingStudent?"Save changes":"Create student"}</button></div></form>}
    {error&&<div className="records-error" role="alert">{error}</div>}
    <div className="records-table-wrap"><table className="records-table"><thead><tr><th>STUDENT</th><th>STUDENT NUMBER</th><th>CLASS</th><th>STATUS</th>{(canWrite||canManageRfid)&&<th>ACTION</th>}</tr></thead><tbody>{loading?<tr><td colSpan={(canWrite||canManageRfid)?5:4} className="records-state">Loading student records…</td></tr>:filtered.length===0?<tr><td colSpan={(canWrite||canManageRfid)?5:4} className="records-state">{rows.length===0?"No student records yet. Add the first student when you're ready.":"No students match that search."}</td></tr>:filtered.map(student=><tr key={student.id}><td><strong className="records-person">{student.full_name}</strong></td><td><span className="records-mono">{student.student_number}</span></td><td>{student.classes?student.classes.name+(student.classes.division?" · "+student.classes.division:""):"Unassigned"}</td><td><span className={"records-status records-status--"+student.status}>{student.status}</span></td>{(canWrite||canManageRfid)&&<td className="records-row-actions">{canManageRfid&&<button className="records-action" onClick={()=>setSelectedStudent(student)}>Manage RFID</button>}{canWrite&&<><button className="records-action" onClick={()=>{setEditingStudent(student);setShowForm(true);}}>Edit</button><button className="records-action" onClick={()=>void toggleStatus(student)} disabled={student.status==="archived"}>{student.status==="active"?"Deactivate":"Reactivate"}</button></>}</td>}</tr>)}</tbody></table></div>
    <p className="records-footnote"><Archive size={13}/> Records are deactivated rather than deleted so attendance history can remain attributable.</p>
    {selectedStudent&&canManageRfid&&<RfidCredentialManager student={selectedStudent} onClose={()=>setSelectedStudent(null)}/>}
  </section>;
}
