import {useEffect,useMemo,useState} from "react";
import {FileSearch,RefreshCw,Search,ShieldCheck} from "lucide-react";
import {useAuth} from "../../lib/auth/AuthProvider";
import {supabase} from "../../lib/supabase/client";
import "./audit.css";

type AuditRow={
  id:string;
  occurred_at:string;
  actor_user_id:string|null;
  action:string;
  resource_type:string;
  resource_id:string|null;
  outcome:"success"|"denied"|"failure";
  metadata:Record<string,unknown>;
};

const dateLabel=(value:string)=>new Intl.DateTimeFormat(undefined,{dateStyle:"medium",timeStyle:"short"}).format(new Date(value));
const shortId=(value:string|null)=>value?value.slice(0,8)+"…":"System";

export function AuditPage(){
  const {activeMembership}=useAuth();
  const institutionId=activeMembership?.institution_id;
  const [events,setEvents]=useState<AuditRow[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [query,setQuery]=useState("");
  const [outcome,setOutcome]=useState<"all"|"success"|"denied"|"failure">("all");
  const [refreshKey,setRefreshKey]=useState(0);

  useEffect(()=>{
    let alive=true;
    const load=async()=>{
      if(!supabase||!institutionId){setEvents([]);setLoading(false);return;}
      setLoading(true);
      const {data,error:loadError}=await supabase.from("audit_events")
        .select("id,occurred_at,actor_user_id,action,resource_type,resource_id,outcome,metadata")
        .eq("institution_id",institutionId)
        .order("occurred_at",{ascending:false})
        .limit(100);
      if(!alive)return;
      if(loadError){setError("Audit history could not be loaded. Confirm your institution access.");setEvents([]);}
      else{setEvents((data??[]) as AuditRow[]);setError("");}
      setLoading(false);
    };
    void load();
    return()=>{alive=false;};
  },[institutionId,refreshKey]);

  const filtered=useMemo(()=>{
    const term=query.trim().toLowerCase();
    return events.filter(event=>{
      if(outcome!=="all"&&event.outcome!==outcome)return false;
      if(!term)return true;
      return [event.action,event.resource_type,event.resource_id??"",event.actor_user_id??"",JSON.stringify(event.metadata)].join(" ").toLowerCase().includes(term);
    });
  },[events,query,outcome]);

  return <section className="audit-page">
    <div className="audit-heading"><div><div className="eyebrow">SECURITY &amp; ACCOUNTABILITY</div><h1>Audit log</h1><p>Read-only history of sensitive activity within this institution.</p></div><div className="audit-count"><ShieldCheck size={17}/><strong>{filtered.length}</strong><span>events shown</span></div></div>
    <section className="audit-panel">
      <div className="audit-toolbar">
        <label className="audit-search"><Search size={16}/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search actions, resources or IDs"/></label>
        <select value={outcome} onChange={event=>setOutcome(event.target.value as typeof outcome)} aria-label="Filter by outcome"><option value="all">All outcomes</option><option value="success">Success</option><option value="denied">Denied</option><option value="failure">Failure</option></select>
        <button className="button button-secondary" onClick={()=>setRefreshKey(value=>value+1)} disabled={loading}><RefreshCw size={15}/>Refresh</button>
      </div>
      {error&&<p className="audit-error" role="alert">{error}</p>}
      <div className="audit-table-wrap"><table className="audit-table"><thead><tr><th>WHEN</th><th>ACTION</th><th>RESOURCE</th><th>ACTOR</th><th>OUTCOME</th><th>DETAILS</th></tr></thead><tbody>
        {loading?<tr><td colSpan={6} className="audit-empty">Loading audit history…</td></tr>
        :filtered.length===0?<tr><td colSpan={6} className="audit-empty"><FileSearch size={20}/><span>No matching audit events.</span></td></tr>
        :filtered.map(event=><tr key={event.id}>
          <td>{dateLabel(event.occurred_at)}</td>
          <td><strong className="audit-action">{event.action}</strong></td>
          <td><span className="audit-resource">{event.resource_type}</span><small>{shortId(event.resource_id)}</small></td>
          <td><code>{shortId(event.actor_user_id)}</code></td>
          <td><span className={"audit-outcome audit-outcome--"+event.outcome}>{event.outcome}</span></td>
          <td><details className="audit-details"><summary>View</summary><pre>{JSON.stringify(event.metadata,null,2)}</pre></details></td>
        </tr>)}
      </tbody></table></div>
      <p className="audit-footnote">Showing up to the latest 100 events. Audit records are append-only; this workspace does not expose edit or delete controls.</p>
    </section>
  </section>;
}
