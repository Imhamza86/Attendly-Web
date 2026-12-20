import {useEffect,useState} from "react";
import {RefreshCw,Search,Users} from "lucide-react";
import {useAuth} from "../../lib/auth/AuthProvider";
import {supabase} from "../../lib/supabase/client";
import "../records/records.css";

type LookupRow={
  student_id:string;
  student_number:string;
  full_name:string;
  class_name:string;
  division:string;
  status:"active"|"inactive"|"archived";
};

export function OperatorStudentLookupPage(){
  const {activeMembership}=useAuth();
  const institutionId=activeMembership?.institution_id;
  const [query,setQuery]=useState("");
  const [rows,setRows]=useState<LookupRow[]>([]);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  const [reloadKey,setReloadKey]=useState(0);
  const term=query.trim();

  useEffect(()=>{
    let alive=true;
    const client=supabase;
    if(!client||!institutionId||term.length<2){
      setRows([]);
      setLoading(false);
      setError("");
      return;
    }
    const timer=window.setTimeout(()=>{
      const run=async()=>{
        setLoading(true);
        setError("");
        const {data,error:lookupError}=await client.rpc("lookup_students_for_operator",{
          _institution_id:institutionId,
          _query:term,
        });
        if(!alive)return;
        if(lookupError){
          setRows([]);
          setError("Student lookup is unavailable. Check your institution access and try again.");
        }else{
          setRows((data??[]) as LookupRow[]);
        }
        setLoading(false);
      };
      void run();
    },250);
    return()=>{
      alive=false;
      window.clearTimeout(timer);
    };
  },[institutionId,term,reloadKey]);

  if(!supabase)return <section className="records-page"><div className="records-heading"><div><div className="eyebrow">ATTENDANCE OPERATIONS</div><h1>Student lookup</h1><p>Find a student using a limited, read-only lookup.</p></div></div><div className="records-notice">Connect the development Supabase environment to search real records.</div></section>;

  return <section className="records-page">
    <div className="records-heading"><div><div className="eyebrow">ATTENDANCE OPERATIONS</div><h1>Student lookup</h1><p>Search by student name or student number. Results are read-only and limited to 20 matches.</p></div></div>
    <div className="records-toolbar">
      <label className="records-search"><Search size={16}/><span className="sr-only">Search student name or number</span><input value={query} onChange={event=>setQuery(event.target.value)} maxLength={80} placeholder="Enter at least 2 characters…"/></label>
      <div className="records-summary"><Users size={15}/><strong>{rows.length}</strong><span>{rows.length===1?"match":"matches"}</span></div>
      <button className="button button-secondary" onClick={()=>setReloadKey(value=>value+1)} disabled={loading||term.length<2}><RefreshCw size={15}/>Refresh</button>
    </div>
    {error&&<div className="records-error" role="alert">{error}</div>}
    <div className="records-table-wrap">
      <table className="records-table">
        <thead><tr><th>STUDENT</th><th>STUDENT NUMBER</th><th>CLASS</th><th>STATUS</th></tr></thead>
        <tbody>
          {term.length<2?<tr><td colSpan={4} className="records-state">Enter at least 2 characters to search. No student list is loaded by default.</td></tr>
          :loading?<tr><td colSpan={4} className="records-state">Searching institution records…</td></tr>
          :rows.length===0?<tr><td colSpan={4} className="records-state">No matching students found.</td></tr>
          :rows.map(student=><tr key={student.student_id}>
            <td><strong className="records-person">{student.full_name}</strong></td>
            <td><span className="records-mono">{student.student_number}</span></td>
            <td>{student.class_name?student.class_name+(student.division?" · "+student.division:""):"Unassigned"}</td>
            <td><span className={"records-status records-status--"+student.status}>{student.status}</span></td>
          </tr>)}
        </tbody>
      </table>
    </div>
    <p className="records-footnote">Read-only lookup. Student records, class placement, RFID credentials and attendance history cannot be changed from this workspace.</p>
  </section>;
}
