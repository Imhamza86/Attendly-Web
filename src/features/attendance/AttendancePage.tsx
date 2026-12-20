import {useEffect,useMemo,useState,type FormEvent} from "react";
import {CheckCircle2,Clock3,History,RefreshCw,ShieldCheck,UserCheck,UserX,Users} from "lucide-react";
import {useAuth} from "../../lib/auth/AuthProvider";
import {can} from "../../lib/auth/permissions";
import {supabase} from "../../lib/supabase/client";
import "../records/records.css";
import "./attendance.css";

type ClassOption={id:string;name:string;division:string;academic_year:string};
type StudentRow={id:string;student_number:string;full_name:string};
type AttendanceSession={id:string;student_id:string;attendance_date:string;check_in_at:string|null;check_out_at:string|null;status:"not_started"|"checked_in"|"completed";student_number_snapshot:string;student_name_snapshot:string;class_name_snapshot:string};
type AttendanceEvent={id:string;student_id:string;event_type:"IN"|"OUT";source:"manual"|"rfid";occurred_at:string;student_number_snapshot:string;student_name_snapshot:string};
type AttendanceAdjustment={id:string;session_id:string;previous_check_in_at:string;new_check_in_at:string;previous_check_out_at:string|null;new_check_out_at:string|null;reason:string;created_at:string};

function dateForTimezone(timeZone:string){
  const parts=new Intl.DateTimeFormat("en-CA",{timeZone,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
  const part=(type:string)=>parts.find(item=>item.type===type)?.value??"";
  return part("year")+"-"+part("month")+"-"+part("day");
}
function formatTime(value:string|null,timeZone:string){
  return value?new Intl.DateTimeFormat(undefined,{timeZone,hour:"2-digit",minute:"2-digit"}).format(new Date(value)):"—";
}
function toLocalDateTime(value:string|null,timeZone:string){
  if(!value)return "";
  const parts=new Intl.DateTimeFormat("en-CA",{timeZone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date(value));
  const part=(type:string)=>parts.find(item=>item.type===type)?.value??"";
  return part("year")+"-"+part("month")+"-"+part("day")+"T"+part("hour")+":"+part("minute");
}
function fromLocalDateTime(value:string,timeZone:string){
  const [datePart,timePart]=value.split("T");const [year,month,day]=datePart.split("-").map(Number);const [hour,minute]=timePart.split(":").map(Number);
  const target=Date.UTC(year,month-1,day,hour,minute);let guess=target;
  for(let attempt=0;attempt<4;attempt+=1){
    const parts=new Intl.DateTimeFormat("en-CA",{timeZone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date(guess));
    const part=(type:string)=>Number(parts.find(item=>item.type===type)?.value??0);
    const observed=Date.UTC(part("year"),part("month")-1,part("day"),part("hour"),part("minute"));
    const difference=target-observed;if(difference===0)break;guess+=difference;
  }
  const result=new Date(guess);
  if(toLocalDateTime(result.toISOString(),timeZone)!==value)throw new Error("That local time does not exist in the institution time zone.");
  return result.toISOString();
}

export function AttendancePage(){
  const {activeMembership}=useAuth();
  const institutionId=activeMembership?.institution_id;
  const institutionTimezone=activeMembership?.institutions?.timezone??"UTC";
  const canWrite=can(activeMembership?.role,"attendance:write");
  const canCorrect=can(activeMembership?.role,"attendance:approve-correction");
  const [classes,setClasses]=useState<ClassOption[]>([]);
  const [selectedClassId,setSelectedClassId]=useState("");
  const [selectedDate,setSelectedDate]=useState(()=>dateForTimezone("UTC"));
  const [students,setStudents]=useState<StudentRow[]>([]);
  const [sessions,setSessions]=useState<AttendanceSession[]>([]);
  const [events,setEvents]=useState<AttendanceEvent[]>([]);
  const [adjustments,setAdjustments]=useState<AttendanceAdjustment[]>([]);
  const [loadingClasses,setLoadingClasses]=useState(true);
  const [loading,setLoading]=useState(false);
  const [busyStudentId,setBusyStudentId]=useState<string|null>(null);
  const [reloadKey,setReloadKey]=useState(0);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [correctionTarget,setCorrectionTarget]=useState<AttendanceSession|null>(null);
  const [correctionIn,setCorrectionIn]=useState("");
  const [correctionOut,setCorrectionOut]=useState("");
  const [correctionReason,setCorrectionReason]=useState("");
  const [savingCorrection,setSavingCorrection]=useState(false);

  useEffect(()=>{setSelectedDate(dateForTimezone(institutionTimezone));},[institutionTimezone]);

  useEffect(()=>{
    let alive=true;
    const loadClasses=async()=>{
      if(!supabase||!institutionId){setClasses([]);setLoadingClasses(false);return;}
      setLoadingClasses(true);setSelectedClassId("");
      const {data,error:loadError}=await supabase.from("classes").select("id,name,division,academic_year").eq("institution_id",institutionId).eq("status","active").order("name");
      if(!alive)return;
      if(loadError){setError("Classes could not be loaded. Check your institution access.");setClasses([]);}
      else{const next=(data??[]) as ClassOption[];setClasses(next);setSelectedClassId(next[0]?.id??"");}
      setLoadingClasses(false);
    };
    void loadClasses();
    return()=>{alive=false;};
  },[institutionId]);

  useEffect(()=>{
    let alive=true;
    const loadAttendance=async()=>{
      if(!supabase||!institutionId||!selectedClassId||!selectedDate){setStudents([]);setSessions([]);setEvents([]);setAdjustments([]);return;}
      setLoading(true);setError("");
      const [studentResult,sessionResult,eventResult]=await Promise.all([
        supabase.from("students").select("id,student_number,full_name").eq("institution_id",institutionId).eq("class_id",selectedClassId).eq("status","active").order("full_name"),
        supabase.from("attendance_sessions").select("id,student_id,attendance_date,check_in_at,check_out_at,status,student_number_snapshot,student_name_snapshot,class_name_snapshot").eq("institution_id",institutionId).eq("class_id",selectedClassId).eq("attendance_date",selectedDate).order("student_name_snapshot"),
        supabase.from("attendance_events").select("id,student_id,event_type,source,occurred_at,student_number_snapshot,student_name_snapshot").eq("institution_id",institutionId).eq("class_id",selectedClassId).eq("attendance_date",selectedDate).order("occurred_at",{ascending:false}).limit(200),
      ]);
      if(!alive)return;
      const firstError=studentResult.error??sessionResult.error??eventResult.error;
      if(firstError){setError("Attendance data could not be loaded. Your class access may have changed.");setStudents([]);setSessions([]);setEvents([]);setAdjustments([]);setLoading(false);return;}
      const nextSessions=(sessionResult.data??[]) as AttendanceSession[];
      setStudents((studentResult.data??[]) as StudentRow[]);
      setSessions(nextSessions);
      setEvents((eventResult.data??[]) as AttendanceEvent[]);
      if(nextSessions.length){
        const {data:adjustmentData,error:adjustmentError}=await supabase.from("attendance_adjustments").select("id,session_id,previous_check_in_at,new_check_in_at,previous_check_out_at,new_check_out_at,reason,created_at").eq("institution_id",institutionId).in("session_id",nextSessions.map(session=>session.id)).order("created_at",{ascending:false});
        if(!alive)return;
        if(adjustmentError){setError("Correction history could not be loaded.");setAdjustments([]);}
        else setAdjustments((adjustmentData??[]) as AttendanceAdjustment[]);
      }else setAdjustments([]);
      setLoading(false);
    };
    void loadAttendance();
    return()=>{alive=false;};
  },[institutionId,selectedClassId,selectedDate,reloadKey]);

  const sessionByStudent=useMemo(()=>new Map(sessions.map(session=>[session.student_id,session])),[sessions]);
  const checkedInCount=students.filter(student=>{const status=sessionByStudent.get(student.id)?.status;return status==="checked_in"||status==="completed";}).length;
  const completedCount=students.filter(student=>sessionByStudent.get(student.id)?.status==="completed").length;
  const pendingCount=Math.max(0,students.length-checkedInCount);
  const isToday=selectedDate===dateForTimezone(institutionTimezone);

  async function markAttendance(student:StudentRow,eventType:"IN"|"OUT"){
    if(!supabase||!institutionId||!canWrite)return;
    if(!isToday){setError("New attendance can only be recorded for today. Use the audited correction workflow for historical changes.");return;}
    setBusyStudentId(student.id);setError("");setNotice("");
    const {data,error:rpcError}=await supabase.rpc("record_manual_attendance",{
      _institution_id:institutionId,
      _student_id:student.id,
      _event_type:eventType,
      _occurred_at:new Date().toISOString(),
      _idempotency_key:crypto.randomUUID(),
    });
    setBusyStudentId(null);
    if(rpcError){setError("Attendance could not be recorded. Refresh and try again.");return;}
    const result=data as {status?:string};
    if(result?.status==="accepted")setNotice(student.full_name+" marked "+eventType+".");
    else if(result?.status==="duplicate")setNotice("This attendance action was already recorded.");
    else if(result?.status==="conflict")setError("A student must be checked in before they can be checked out.");
    else if(result?.status==="not_authorised")setError("You are not assigned to this class or your session needs verification.");
    else if(result?.status==="invalid_time")setError("The attendance time is outside the allowed recording window.");
    else setError("Attendance was not recorded ("+(result?.status??"unknown result")+").");
    setReloadKey(value=>value+1);
  }

  function openCorrection(session:AttendanceSession){
    setCorrectionTarget(session);setCorrectionIn(toLocalDateTime(session.check_in_at,institutionTimezone));setCorrectionOut(toLocalDateTime(session.check_out_at,institutionTimezone));setCorrectionReason("");setError("");setNotice("");
  }
  async function saveCorrection(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(!supabase||!correctionTarget)return;
    if(correctionReason.trim().length<10){setError("Explain the correction in at least 10 characters.");return;}
    let correctedCheckIn:string;let correctedCheckOut:string|null;
    try{correctedCheckIn=fromLocalDateTime(correctionIn,institutionTimezone);correctedCheckOut=correctionOut?fromLocalDateTime(correctionOut,institutionTimezone):null;}
    catch{setError("That time is invalid in the institution time zone. Check the selected date and time.");return;}
    setSavingCorrection(true);setError("");
    const {data,error:rpcError}=await supabase.rpc("correct_attendance_session",{
      _session_id:correctionTarget.id,
      _new_check_in_at:correctedCheckIn,
      _new_check_out_at:correctedCheckOut,
      _reason:correctionReason.trim(),
    });
    setSavingCorrection(false);
    if(rpcError){setError("Correction could not be saved. Verify the times and your administrator access.");return;}
    const result=data as {status?:string};
    if(result?.status!=="accepted"){setError(result?.status==="not_authorised"?"Only an owner or administrator with verified MFA can correct attendance.":"The correction was rejected ("+(result?.status??"unknown result")+").");return;}
    setNotice("Attendance correction saved and added to the audit history.");setCorrectionTarget(null);setReloadKey(value=>value+1);
  }

  if(!supabase)return <section className="attendance-page"><div className="eyebrow">ATTENDANCE OPERATIONS</div><h1>Attendance</h1><div className="records-error">Connect the development Supabase project before recording live attendance. No demo attendance is shown.</div></section>;

  return <section className="attendance-page">
    <div className="attendance-heading"><div><div className="eyebrow">ATTENDANCE OPERATIONS</div><h1>Daily attendance</h1><p>Record IN/OUT events, review the immutable event trail and correct mistakes with an audit reason.</p></div><div className="attendance-filters"><label>Class<select value={selectedClassId} onChange={event=>setSelectedClassId(event.target.value)} disabled={loadingClasses||classes.length===0}><option value="">Choose class</option>{classes.map(item=><option key={item.id} value={item.id}>{item.name}{item.division?" · "+item.division:""} · {item.academic_year}</option>)}</select></label><label>Date<input type="date" max={dateForTimezone(institutionTimezone)} value={selectedDate} onChange={event=>setSelectedDate(event.target.value)}/></label><button className="icon-button attendance-refresh" aria-label="Refresh attendance" onClick={()=>setReloadKey(value=>value+1)} disabled={loading}><RefreshCw size={17}/></button></div></div>

    {error&&<div className="records-error" role="alert">{error}</div>}{notice&&<div className="records-notice" role="status">{notice}</div>}
    <div className="attendance-summary">
      <div className="attendance-stat"><span><Users size={17}/></span><div><strong>{students.length}</strong><small>Active students</small></div></div>
      <div className="attendance-stat"><span><UserCheck size={17}/></span><div><strong>{checkedInCount}</strong><small>Checked in</small></div></div>
      <div className="attendance-stat"><span><CheckCircle2 size={17}/></span><div><strong>{completedCount}</strong><small>Checked out</small></div></div>
      <div className="attendance-stat"><span><UserX size={17}/></span><div><strong>{pendingCount}</strong><small>Not checked in</small></div></div>
    </div>

    <div className="attendance-table-card"><div className="attendance-card-heading"><div><strong>Class register</strong><p>{classes.find(item=>item.id===selectedClassId)?.name??"Select a class"} · {selectedDate}</p></div><span className="attendance-live-label"><i/> Database-backed</span></div>
      {loadingClasses||loading?<div className="attendance-empty" role="status">Loading attendance records…</div>:classes.length===0?<div className="attendance-empty">No active classes are available to this account.</div>:students.length===0?<div className="attendance-empty">No active students are assigned to this class.</div>:<div className="records-table-wrap"><table className="records-table attendance-table"><thead><tr><th>STUDENT</th><th>STATUS</th><th>CHECK IN</th><th>CHECK OUT</th><th>ACTION</th></tr></thead><tbody>{students.map(student=>{const session=sessionByStudent.get(student.id);const status=session?.status??"not_started";return <tr key={student.id}><td><strong>{student.full_name}</strong><small className="attendance-student-number">{student.student_number}</small></td><td><span className={"records-status records-status--"+(status==="completed"?"active":status==="checked_in"?"warning":"inactive")}>{status==="completed"?"Completed":status==="checked_in"?"Checked in":"Not marked"}</span></td><td>{formatTime(session?.check_in_at??null,institutionTimezone)}</td><td>{formatTime(session?.check_out_at??null,institutionTimezone)}</td><td><div className="attendance-row-actions">{canWrite&&isToday&&status!=="completed"&&<button className="button button-primary button-small" disabled={busyStudentId===student.id} onClick={()=>void markAttendance(student,status==="checked_in"?"OUT":"IN")}>{busyStudentId===student.id?"Saving…":status==="checked_in"?"Mark OUT":"Mark IN"}</button>}{canCorrect&&session&&status!=="not_started"&&<button className="records-action" onClick={()=>openCorrection(session)}>Correct</button>}</div></td></tr>;})}</tbody></table></div>}
      <div className="attendance-card-footnote"><ShieldCheck size={14}/><span>{canWrite&&!isToday?"Historical dates are read-only. Use an audited correction for a genuine historical mistake. ":"Manual attendance is restricted to assigned faculty and MFA-verified administrators. "}Direct browser writes are blocked by database policy.</span></div>
    </div>

    <div className="attendance-history-grid"><section className="attendance-history-card"><div className="attendance-card-heading"><div><strong><History size={15}/> Event history</strong><p>Immutable IN/OUT events for the selected class and date.</p></div><span>{events.length} events</span></div>{events.length===0?<div className="attendance-empty attendance-empty--compact">No attendance events recorded for this date.</div>:<div className="attendance-event-list">{events.map(item=><div className="attendance-event" key={item.id}><span className={"attendance-event-type attendance-event-type--"+item.event_type.toLowerCase()}>{item.event_type}</span><div><strong>{item.student_name_snapshot}</strong><small>{item.student_number_snapshot} · {item.source==="rfid"?"RFID reader":"Manual entry"}</small></div><time>{formatTime(item.occurred_at,institutionTimezone)}</time></div>)}</div>}</section>
      <section className="attendance-history-card"><div className="attendance-card-heading"><div><strong><Clock3 size={15}/> Correction history</strong><p>Before/after values and administrator reasons.</p></div><span>{adjustments.length} changes</span></div>{adjustments.length===0?<div className="attendance-empty attendance-empty--compact">No corrections have been made.</div>:<div className="attendance-adjustment-list">{adjustments.map(item=>{const session=sessions.find(row=>row.id===item.session_id);return <article key={item.id}><strong>{session?.student_name_snapshot??"Student record"}</strong><small>{formatTime(item.previous_check_in_at,institutionTimezone)} → {formatTime(item.new_check_in_at,institutionTimezone)} check-in · {formatTime(item.previous_check_out_at,institutionTimezone)} → {formatTime(item.new_check_out_at,institutionTimezone)} check-out</small><p>{item.reason}</p><time>{new Date(item.created_at).toLocaleString()}</time></article>;})}</div>}</section></div>

    {correctionTarget&&<div className="attendance-modal-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setCorrectionTarget(null);}}><form className="attendance-correction-modal" role="dialog" aria-modal="true" aria-labelledby="attendance-correction-title" onSubmit={saveCorrection}><div className="attendance-modal-heading"><div><div className="eyebrow">AUDITED CORRECTION</div><h2 id="attendance-correction-title">Correct attendance</h2><p>{correctionTarget.student_name_snapshot} · {correctionTarget.student_number_snapshot}</p></div><button type="button" className="icon-button" aria-label="Close correction" onClick={()=>setCorrectionTarget(null)}>×</button></div><label>Correct check-in<input type="datetime-local" required value={correctionIn} onChange={event=>setCorrectionIn(event.target.value)}/></label><label>Correct check-out<input type="datetime-local" value={correctionOut} onChange={event=>setCorrectionOut(event.target.value)}/></label><label>Reason for correction<textarea required minLength={10} maxLength={500} rows={3} value={correctionReason} onChange={event=>setCorrectionReason(event.target.value)} placeholder="Explain why the original attendance times need to change."/></label><p className="attendance-correction-warning">The original events are preserved. This creates a separate adjustment record and audit entry.</p><div className="attendance-modal-actions"><button type="button" className="button button-secondary" onClick={()=>setCorrectionTarget(null)}>Cancel</button><button className="button button-primary" disabled={savingCorrection}>{savingCorrection?"Saving…":"Save correction"}</button></div></form></div>}
  </section>;
}

