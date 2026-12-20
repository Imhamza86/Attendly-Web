import {useEffect,useState} from "react";
import {NavLink,Outlet,useLocation} from "react-router-dom";
import {useAuth} from "../lib/auth/AuthProvider";
import {Activity,Bell,BookOpen,CalendarDays,ChevronDown,ClipboardList,Command,LayoutDashboard,Menu,Monitor,Moon,Search,Settings2,ShieldCheck,Sun,Users,X} from "lucide-react";

const items=[{label:"Overview",to:"/",icon:LayoutDashboard,end:true},{label:"Attendance",to:"/attendance",icon:CalendarDays},{label:"Students",to:"/students",icon:Users},{label:"Classes & sessions",to:"/classes",icon:BookOpen},{label:"Devices",to:"/devices",icon:Monitor},{label:"Reports",to:"/reports",icon:Activity}];

function getInitialTheme(): "light"|"dark" {
  if(typeof window==="undefined") return "light";
  try {
    const saved=window.localStorage.getItem("attendly-theme");
    if(saved==="light"||saved==="dark") return saved;
  } catch { /* Storage may be unavailable; fall back to the system preference. */ }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches?"dark":"light";
}

export function AppShell(){
  const location=useLocation();
  const [open,setOpen]=useState(false);
  const [search,setSearch]=useState(false);
  const [theme,setTheme]=useState<"light"|"dark">(getInitialTheme);
  const {isConfigured,user,memberships,activeMembership,setActiveInstitution,signOut}=useAuth();
  const pageLabel=location.pathname==="/lookup"?"Student lookup":location.pathname==="/students"?"Students":location.pathname==="/classes"?"Classes & sessions":location.pathname==="/attendance"?"Attendance":location.pathname==="/devices"?"Devices":location.pathname==="/reports"?"Reports":location.pathname==="/team"?"Team & roles":location.pathname==="/settings"?"Settings":location.pathname==="/audit"?"Audit log":"Overview";
  const workspaceName=activeMembership?.institutions?.name??"Northstar Institute";
  const accountLabel=user?.email??"Alex Morgan";
  const roleLabel=activeMembership?.role??"Demo administrator";
  const navItems=activeMembership?.role==="operator"?items.filter(item=>item.to!=="/students").concat([{label:"Student lookup",to:"/lookup",icon:Users}]):items;
  const managementItems=activeMembership?.role==="owner"?[{label:"Team & roles",to:"/team",icon:ShieldCheck},{label:"Settings",to:"/settings",icon:Settings2},{label:"Audit log",to:"/audit",icon:ClipboardList}]:activeMembership?.role==="admin"?[{label:"Team & roles",to:"/team",icon:ShieldCheck},{label:"Audit log",to:"/audit",icon:ClipboardList}]:activeMembership?.role==="auditor"?[{label:"Audit log",to:"/audit",icon:ClipboardList}]:[];
  const allNavItems=[...navItems,...managementItems];
  const switchInstitution=()=>{if(memberships.length>1&&activeMembership){const index=memberships.findIndex(item=>item.institution_id===activeMembership.institution_id);setActiveInstitution(memberships[(index+1)%memberships.length].institution_id);}};

  useEffect(()=>{
    document.documentElement.dataset.theme=theme;
    try { window.localStorage.setItem("attendly-theme",theme); } catch { /* Theme still works for this session. */ }
  },[theme]);

  useEffect(()=>{
    const onKeyDown=(event:KeyboardEvent)=>{
      if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==="k"){
        event.preventDefault();
        setSearch(value=>!value);
      }
      if(event.key==="Escape"){
        setSearch(false);
        setOpen(false);
      }
    };
    window.addEventListener("keydown",onKeyDown);
    return ()=>window.removeEventListener("keydown",onKeyDown);
  },[]);

  return <div className="app-frame">
    <a className="skip-link" href="#main-content">Skip to main content</a>
    {open&&<button className="mobile-scrim" aria-label="Close navigation" onClick={()=>setOpen(false)}/>}
    <aside className={open?"sidebar sidebar--open":"sidebar"} aria-label="Workspace sidebar">
      <div className="brand-lockup"><div className="brand-mark" aria-hidden="true">a.</div><div><b className="brand-name">attendly</b><small className="brand-caption">ATTENDANCE OPERATIONS</small></div><button className="icon-button sidebar-close" aria-label="Close navigation" onClick={()=>setOpen(false)}><X size={18}/></button></div>
      <button className="workspace-switcher" type="button" onClick={switchInstitution} aria-label={memberships.length>1?"Switch institution":`Current institution: ${workspaceName}`}><div className="workspace-avatar">{workspaceName.slice(0,1).toUpperCase()}</div><div className="workspace-copy"><strong>{workspaceName}</strong><span>{isConfigured?roleLabel:"Demo workspace"}</span></div>{memberships.length>1&&<ChevronDown size={16}/>}</button>
      <div className="nav-label">WORKSPACE</div>
      <nav className="primary-nav" aria-label="Main navigation">{navItems.map(({label,to,icon:Icon,end})=><NavLink key={to} to={to} end={end} onClick={()=>setOpen(false)} className={({isActive})=>isActive?"nav-link nav-link--active":"nav-link"}><Icon size={18}/><span>{label}</span></NavLink>)}</nav>
      {managementItems.length>0&&<><div className="nav-label nav-label--spaced">MANAGE</div><nav className="primary-nav" aria-label="Management navigation">{managementItems.map(({label,to,icon:Icon})=><NavLink key={to} to={to} onClick={()=>setOpen(false)} className={({isActive})=>isActive?"nav-link nav-link--active":"nav-link"}><Icon size={18}/><span>{label}</span></NavLink>)}</nav></>}
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><Command size={16}/></div><strong>Need a shortcut?</strong><span>Search your workspace to jump to a task.</span><button onClick={()=>setSearch(true)}>Open search <span>⌘ K</span></button></div><div className="profile-row"><div className="profile-avatar">{accountLabel.slice(0,2).toUpperCase()}</div><div className="profile-copy"><strong>{accountLabel}</strong><span>{roleLabel}</span></div>{isConfigured&&<button className="icon-button" aria-label="Sign out" title="Sign out" onClick={()=>void signOut()}><ChevronDown size={17}/></button>}</div></div>
    </aside>
    <div className="main-column">
      <header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu" aria-label="Open navigation" onClick={()=>setOpen(true)}><Menu size={20}/></button><div className="breadcrumb"><span>Workspace</span><span>/</span><strong>{pageLabel}</strong></div></div><div className="topbar-actions"><button className="search-trigger" onClick={()=>setSearch(true)} aria-label="Search workspace (Control or Command plus K)"><Search size={16}/><span>Search anything...</span><kbd>⌘ K</kbd></button><button className="icon-button theme-toggle" aria-label={theme==="light"?"Switch to dark theme":"Switch to light theme"} title={theme==="light"?"Switch to dark theme":"Switch to light theme"} onClick={()=>setTheme(value=>value==="light"?"dark":"light")}>{theme==="light"?<Moon size={18}/>:<Sun size={18}/>}</button><button className="icon-button notification-button" aria-label="Notifications"><Bell size={19}/><i/></button><div className="topbar-date">SAT, 19 DEC</div></div></header>
      <main id="main-content" key={location.key} className="page-content page-content--enter" tabIndex={-1}><Outlet/></main>
      <footer className="app-footer"><span>Attendly workspace</span><span>Development preview · Overview uses synthetic data</span></footer>
    </div>
    {search&&<div className="dialog-backdrop" onMouseDown={event=>{if(event.target===event.currentTarget)setSearch(false);}}><section className="search-dialog" role="dialog" aria-modal="true" aria-labelledby="search-title" onKeyDown={event=>{if(event.key==="Escape")setSearch(false);}}><div className="search-dialog-input"><Search size={19}/><label className="sr-only" htmlFor="workspace-search">Search workspace</label><input id="workspace-search" autoFocus placeholder="Search pages and workspace..." onKeyDown={event=>{if(event.key==="Escape")setSearch(false);}}/><button className="icon-button" aria-label="Close search" onClick={()=>setSearch(false)}><X size={18}/></button></div><h2 id="search-title">Quick navigation</h2><div className="search-options">{allNavItems.map(item=><NavLink key={item.to} to={item.to} onClick={()=>setSearch(false)}><item.icon size={17}/>{item.label}<span>↵</span></NavLink>)}</div><p>Navigation preview only. Workspace-wide results arrive with connected data.</p></section></div>}
  </div>;
}