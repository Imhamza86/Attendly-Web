import {useCallback,useEffect,useMemo,useState,type CSSProperties} from "react";
import {Activity,CalendarDays,Download,RefreshCw,Users} from "lucide-react";
import {useAuth} from "../../lib/auth/AuthProvider";
import {supabase} from "../../lib/supabase/client";
import {AnimatedNumber} from "../../components/AnimatedNumber";
import "../records/records.css";
import "./reports.css";

type ClassOption={id:string;name:string;division:string};
type SessionRow={id:string;attendance_date:string;status:"not_started"|"checked_in"|"completed";student_name_snapshot:string;student_number_snapshot:string;class_name_snapshot:string;check_in_at:string|null;check_out_at:string|null};

function dateValue(date:Date){return date.toISOString().slice(0,10);}
function shiftDate(days:number){const date=new Date();date.setDate(date.getDate()+days);return dateValue(date);}
function csvCell(value:string){return '"'+value.replace(/"/g,'""')+'"';}

export function ReportsPage(){
  const {activeMembership}=useAuth();
  const institutionId=activeMembership?.institution_id;
  const [classes,setClasses]=useState<ClassOption[]>([]);
  const [classId,setClassId]=useState("all");
  const [from,setFrom]=useState(()=>shiftDate(-29));
  const [to,setTo]=useState(()=>shiftDate(0));
  const [rows,setRows]=useState<SessionRow[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [loaded,setLoaded]=useState(false);

  useEffect(()=>{
    let alive=true;
    const load=async()=>{
      if(!supabase||!institutionId){setLoading(false);return;}
      const {data,error:loadError}=await supabase.from("classes").select("id,name,division").eq("institution_id",institutionId).order("name");
      if(!alive)return;
      if(loadError)setError("Class filters could not be loaded. Check your institution access.");
      else setClasses((data??[]) as ClassOption[]);
    };
    void load();
    return()=>{alive=false;};
  },[institutionId]);

  const loadReport=useCallback(async()=>{
    if(!supabase||!institutionId)return;
    if(from>to){setError("The start date must be on or before the end date.");return;}
    setLoading(true);setError("");
    let query=supabase.from("attendance_sessions").select("id,attendance_date,status,student_name_snapshot,student_number_snapshot,class_name_snapshot,check_in_at,check_out_at").eq("institution_id",institutionId).gte("attendance_date",from).lte("attendance_date",to).order("attendance_date",{ascending:true}).order("student_name_snapshot").limit(5000);
    if(classId!=="all")query=query.eq("class_id",classId);
    const {data,error:loadError}=await query;
    if(loadError){setError("Attendance report could not be loaded. Check your access and try again.");setRows([]);}
    else{setRows((data??[]) as SessionRow[]);setLoaded(true);}
    setLoading(false);
  },[institutionId,from,to,classId]);

  useEffect(()=>{void loadReport();},[loadReport]);

  const daily=useMemo(()=>{
    const map=new Map<string,number>();
    for(const row of rows)map.set(row.attendance_date,(map.get(row.attendance_date)??0)+1);
    return [...map.entries()].sort(([a],[b])=>a.localeCompare(b)).slice(-14);
  },[rows]);
  const checkedIn=rows.filter(row=>row.status==="checked_in"||row.status==="completed").length;
  const checkedOut=rows.filter(row=>row.status==="completed").length;
  const uniqueStudents=new Set(rows.map(row=>row.student_number_snapshot)).size;
  const peak=Math.max(1,...daily.map(([,count])=>count));

  function exportCsv(){
    const header=["Date","Student number","Student name","Class","Status","Check in","Check out"];
    const body=rows.map(row=>[row.attendance_date,row.student_number_snapshot,row.student_name_snapshot,row.class_name_snapshot,row.status,row.check_in_at??"",row.check_out_at??""].map(csvCell).join(","));
    const blob=new Blob(["\uFEFF"+[header.map(csvCell).join(","),...body].join("\r\n")],{type:"text/csv;charset=utf-8;"});
    const url=URL.createObjectURL(blob);const anchor=document.createElement("a");anchor.href=url;anchor.download="attendly-attendance-report-"+from+"-to-"+to+".csv";anchor.click();URL.revokeObjectURL(url);
  }

  if(!supabase)return <section className="reports-page"><div className="reports-heading"><div><div className="eyebrow">REPORTING & ANALYTICS</div><h1>Reports</h1><p>Review recorded attendance trends and export institution-scoped data.</p></div></div><div className="records-notice">Reports are ready to connect, but this deployment has no Supabase browser configuration yet. Add the approved VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY environment variables in Vercel, then redeploy. No sample report values are shown.</div></section>;

  return <section className="reports-page">
    <div className="reports-heading"><div><div className="eyebrow">REPORTING & ANALYTICS</div><h1>Attendance reports</h1><p>Summaries are calculated from saved attendance sessions, not sample dashboard values.</p></div><button className="button button-secondary" onClick={()=>void loadReport()} disabled={loading}><RefreshCw size={15}/>Refresh</button></div>
    <div className="reports-filters"><label>From<input type="date" value={from} max={to} onChange={event=>setFrom(event.target.value)}/></label><label>To<input type="date" value={to} min={from} onChange={event=>setTo(event.target.value)}/></label><label>Class<select value={classId} onChange={event=>setClassId(event.target.value)}><option value="all">All classes</option>{classes.map(item=><option key={item.id} value={item.id}>{item.name}{item.division?" · "+item.division:""}</option>)}</select></label><button className="button button-primary" onClick={()=>void loadReport()} disabled={loading}><CalendarDays size={15}/>Apply filters</button></div>
    {error&&<div className="records-error" role="alert">{error}</div>}
    <div className="reports-metrics">
      <article><span><Activity size={17}/></span><div><strong><AnimatedNumber value={rows.length}/></strong><small>Recorded sessions</small></div></article>
      <article><span><Users size={17}/></span><div><strong><AnimatedNumber value={uniqueStudents}/></strong><small>Unique students</small></div></article>
      <article><span><i className="reports-checkin-dot"/></span><div><strong><AnimatedNumber value={checkedIn}/></strong><small>Checked in</small></div></article>
      <article><span><i className="reports-checkout-dot"/></span><div><strong><AnimatedNumber value={checkedOut}/></strong><small>Checked out</small></div></article>
    </div>
    <div className="reports-chart-panel"><div className="reports-panel-heading"><div><h2>Recorded sessions over time</h2><p>Daily attendance sessions in the selected period · last 14 active days</p></div><button className="button button-secondary" onClick={exportCsv} disabled={!loaded||rows.length===0}><Download size={15}/>Export CSV</button></div>
      {loading?<div className="reports-empty" role="status">Loading report data…</div>:daily.length===0?<div className="reports-empty">No attendance sessions were recorded in this date range.</div>:<div className="reports-bars" role="img" aria-label={"Daily recorded attendance sessions: "+daily.map(([date,count])=>date+" "+count).join(", ")}>{daily.map(([date,count])=><div className="reports-bar-column" key={date}><strong>{count}</strong><div className="reports-bar-track"><i style={{"--bar-height":(count/peak*100)+"%"} as CSSProperties}/></div><small>{new Date(date+"T12:00:00").toLocaleDateString(undefined,{month:"short",day:"numeric"})}</small></div>)}</div>}
    </div>
    <div className="reports-table-panel"><div className="reports-panel-heading"><div><h2>Session details</h2><p>{rows.length.toLocaleString()} records · maximum 5,000 per query</p></div></div><div className="records-table-wrap"><table className="records-table"><thead><tr><th>DATE</th><th>STUDENT</th><th>CLASS</th><th>CHECK IN</th><th>CHECK OUT</th><th>STATUS</th></tr></thead><tbody>{loading?<tr><td colSpan={6} className="records-state">Loading report…</td></tr>:rows.length===0?<tr><td colSpan={6} className="records-state">No matching attendance sessions.</td></tr>:rows.map(row=><tr key={row.id}><td>{row.attendance_date}</td><td><strong>{row.student_name_snapshot}</strong><small>{row.student_number_snapshot}</small></td><td>{row.class_name_snapshot}</td><td>{row.check_in_at?new Date(row.check_in_at).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}):"—"}</td><td>{row.check_out_at?new Date(row.check_out_at).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}):"—"}</td><td><span className={"records-status records-status--"+(row.status==="completed"?"active":row.status==="checked_in"?"warning":"inactive")}>{row.status==="completed"?"Checked out":row.status==="checked_in"?"Checked in":"Not started"}</span></td></tr>)}</tbody></table></div></div>
  </section>;
}
