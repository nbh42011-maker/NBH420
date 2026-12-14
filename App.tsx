import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity, Archive, ArrowDownToLine, ArrowUpFromLine, Check, ChevronDown,
  CircleHelp, Cloud, Command, CreditCard, Download, Filter, LayoutDashboard,
  LockKeyhole, Menu, MoreHorizontal, Pencil, Plus, Search, Settings, ShieldCheck,
  Trash2, Users, X, Zap
} from "lucide-react";

type AccountStatus = "Active" | "Needs review" | "Archived";
type Account = {
  id: string;
  platform: string;
  label: string;
  email: string;
  status: AccountStatus;
  notes: string;
  createdAt: string;
};

const STORAGE_KEY = "nbh420-checker-accounts-v1";
const platforms = ["Epic Games", "Microsoft / Xbox", "Steam", "Roblox", "Minecraft", "Spotify", "PlayStation Network", "TikTok", "Crunchyroll", "Nintendo", "Other"];

function loadAccounts(): Account[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) as Account[] : [];
  } catch { return []; }
}

function App() {
  const [accounts, setAccounts] = useState<Account[]>(loadAccounts);
  const [page, setPage] = useState("Overview");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Account | null>(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState("");
  const [form, setForm] = useState({ platform: "Epic Games", label: "", email: "", status: "Active" as AccountStatus, notes: "" });
  const importRef = useRef<HTMLInputElement>(null);

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts)); }, [accounts]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const filtered = useMemo(() => accounts.filter(a => {
    const text = `${a.platform} ${a.label} ${a.email} ${a.notes}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (filter === "All" || a.status === filter);
  }), [accounts, query, filter]);

  const activeCount = accounts.filter(a => a.status === "Active").length;
  const reviewCount = accounts.filter(a => a.status === "Needs review").length;

  function openAdd() {
    setEditing(null);
    setForm({ platform: "Epic Games", label: "", email: "", status: "Active", notes: "" });
    setModal(true);
  }
  function openEdit(account: Account) {
    setEditing(account);
    setForm({ platform: account.platform, label: account.label, email: account.email, status: account.status, notes: account.notes });
    setModal(true);
  }
  function saveAccount(e: React.FormEvent) {
    e.preventDefault();
    if (!form.label.trim()) return;
    if (editing) {
      setAccounts(prev => prev.map(a => a.id === editing.id ? { ...a, ...form } : a));
      setToast("Account details updated");
    } else {
      setAccounts(prev => [{ ...form, id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...prev]);
      setToast("Account added to your inventory");
    }
    setModal(false);
  }
  function removeAccount(id: string) {
    if (!window.confirm("Remove this account entry from this browser?")) return;
    setAccounts(prev => prev.filter(a => a.id !== id));
    setToast("Account entry removed");
  }
  function exportJson() {
    const blob = new Blob([JSON.stringify(accounts, null, 2)], { type: "application/json" });
    downloadBlob(blob, "nbh420-accounts-backup.json");
    setToast("Backup exported");
  }
  function exportCsv() {
    const rows = [["Platform", "Label", "Email / username", "Status", "Notes"], ...accounts.map(a => [a.platform, a.label, a.email, a.status, a.notes])];
    const csv = rows.map(row => row.map(v => `"${String(v).replaceAll('"', '""')}"`).join(",")).join("\n");
    downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), "nbh420-accounts.csv");
    setToast("CSV exported");
  }
  function downloadBlob(blob: Blob, name: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = name; a.click();
    URL.revokeObjectURL(url);
  }
  function importJson(file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed) || parsed.some(x => !x.id || !x.platform || !x.label)) throw new Error("Invalid format");
        setAccounts(parsed);
        setToast(`Imported ${parsed.length} account entries`);
      } catch { setToast("That backup file is not valid"); }
    };
    reader.readAsText(file);
  }

  const navItems = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Accounts", icon: Users },
    { name: "Activity", icon: Activity },
    { name: "Settings", icon: Settings }
  ];

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? "open" : ""}`}>
      <div className="brand">
        <img src="/monkey-logo.jpeg" alt="NBH420 monkey mascot" />
        <div><strong>NBH420</strong><span>CHECKER</span></div>
        <button className="icon-button close-nav" onClick={() => setMobileNav(false)} aria-label="Close menu"><X size={18}/></button>
      </div>
      <div className="workspace"><span className="workspace-dot"/> Personal workspace <ChevronDown size={14}/></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{navItems.map(item => <button key={item.name} className={`nav-item ${page === item.name ? "selected" : ""}`} onClick={() => { setPage(item.name); setMobileNav(false); }}>
        <item.icon size={18}/><span>{item.name}</span>{item.name === "Accounts" && accounts.length > 0 && <small>{accounts.length}</small>}
      </button>)}</nav>
      <div className="sidebar-bottom">
        <div className="privacy-card"><ShieldCheck size={18}/><div><b>Local-first storage</b><span>Your entries stay in this browser.</span></div></div>
        <div className="profile"><div className="avatar">N</div><div><b>NBH420</b><span>Personal workspace</span></div><MoreHorizontal size={18}/></div>
      </div>
    </aside>

    <main className="main">
      <header className="topbar">
        <button className="icon-button menu-button" onClick={() => setMobileNav(true)} aria-label="Open menu"><Menu size={20}/></button>
        <div className="breadcrumbs">Workspace <span>/</span> <b>{page}</b></div>
        <div className="top-actions"><div className="searchbox"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search accounts..." /></div><button className="icon-button" title="Help" onClick={() => setToast("Use Accounts to add and organize account records.")}><CircleHelp size={18}/></button></div>
      </header>

      <div className="content">
        {page === "Overview" && <>
          <div className="page-heading"><div><div className="eyebrow">YOUR WORKSPACE</div><h1>Overview</h1><p>A clear view of your account inventory.</p></div><button className="primary" onClick={openAdd}><Plus size={17}/> Add account</button></div>
          <section className="stats-grid">
            <Stat icon={<Users/>} label="Total accounts" value={accounts.length} note="Saved in this browser"/>
            <Stat icon={<Check/>} label="Active" value={activeCount} note="Marked as active"/>
            <Stat icon={<Activity/>} label="Needs review" value={reviewCount} note="Check these entries"/>
            <Stat icon={<Archive/>} label="Archived" value={accounts.filter(a => a.status === "Archived").length} note="Kept for reference"/>
          </section>
          <section className="panel welcome-panel">
            <div className="welcome-copy"><div className="eyebrow red">NBH420 ACCOUNT HUB</div><h2>Everything organized.<br/><em>Nothing overlooked.</em></h2><p>Keep a tidy inventory of the accounts you own, track their status, and export a backup whenever you need it.</p><button className="primary" onClick={openAdd}><Plus size={17}/> Add your first account</button></div>
            <div className="mascot-wrap"><img src="/monkey-logo.jpeg" alt="NBH420 monkey mascot"/></div>
          </section>
          <section className="panel table-panel"><div className="panel-heading"><div><h2>Recent accounts</h2><p>Your latest account entries</p></div><button className="text-button" onClick={() => setPage("Accounts")}>View all <span>→</span></button></div>
            {accounts.length ? <AccountTable accounts={accounts.slice(0, 5)} onEdit={openEdit} onRemove={removeAccount}/> : <EmptyState onAdd={openAdd}/>}
          </section>
        </>}

        {page === "Accounts" && <>
          <div className="page-heading"><div><div className="eyebrow">INVENTORY</div><h1>Accounts</h1><p>Organize account records and keep their status up to date.</p></div><button className="primary" onClick={openAdd}><Plus size={17}/> Add account</button></div>
          <section className="panel table-panel"><div className="toolbar"><div className="filter-tabs">{["All", "Active", "Needs review", "Archived"].map(s => <button key={s} className={filter === s ? "active" : ""} onClick={() => setFilter(s)}>{s}</button>)}</div><div className="toolbar-actions"><button className="secondary small" onClick={exportCsv}><Download size={15}/> CSV</button><button className="secondary small" onClick={exportJson}><ArrowDownToLine size={15}/> Backup</button></div></div>
            {filtered.length ? <AccountTable accounts={filtered} onEdit={openEdit} onRemove={removeAccount}/> : <EmptyState onAdd={openAdd} filtered={accounts.length > 0}/>}
          </section>
        </>}

        {page === "Activity" && <><div className="page-heading"><div><div className="eyebrow">WORKSPACE</div><h1>Activity</h1><p>A snapshot of your current inventory.</p></div></div><section className="stats-grid"><Stat icon={<Users/>} label="Account entries" value={accounts.length} note="All platforms"/><Stat icon={<Check/>} label="Active entries" value={activeCount} note="Currently active"/><Stat icon={<Activity/>} label="Review queue" value={reviewCount} note="Needs attention"/></section><section className="panel info-panel"><Activity/><div><h2>Activity tracking</h2><p>This version tracks inventory status only. It does not sign in to services, test credentials, or access third-party accounts.</p></div></section></>}

        {page === "Settings" && <><div className="page-heading"><div><div className="eyebrow">PREFERENCES</div><h1>Settings</h1><p>Manage your local data and backups.</p></div></div><div className="settings-grid"><section className="panel setting-card"><div className="setting-icon"><LockKeyhole/></div><h2>Privacy & storage</h2><p>Account entries are stored in this browser using local storage. Do not enter passwords, recovery codes, session cookies, or other authentication secrets.</p><div className="setting-row"><span>Storage location</span><b>This browser</b></div><div className="setting-row"><span>Account entries</span><b>{accounts.length}</b></div></section><section className="panel setting-card"><div className="setting-icon"><ArrowDownToLine/></div><h2>Backup & restore</h2><p>Export a JSON backup to move your inventory or restore it later.</p><div className="button-stack"><button className="secondary" onClick={exportJson}><Download size={16}/> Export JSON backup</button><button className="secondary" onClick={() => importRef.current?.click()}><ArrowUpFromLine size={16}/> Import JSON backup</button><input ref={importRef} type="file" accept="application/json,.json" hidden onChange={e => importJson(e.target.files?.[0])}/></div></section></div><section className="panel danger-panel"><div><h2>Clear local inventory</h2><p>Remove all account entries stored by this app in this browser.</p></div><button className="danger" onClick={() => { if (window.confirm("Permanently clear all NBH420 account entries from this browser?")) { setAccounts([]); setToast("Local inventory cleared"); } }}>Clear inventory</button></section></>}
      </div>
      <footer><span>© 2026 NBH420 CHECKER</span><span><span className="online-dot"/> Local workspace</span></footer>
    </main>

    {mobileNav && <div className="scrim" onClick={() => setMobileNav(false)}/>}
    {modal && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setModal(false); }}><form className="modal" onSubmit={saveAccount}>
      <div className="modal-head"><div><div className="eyebrow">ACCOUNT INVENTORY</div><h2>{editing ? "Edit account" : "Add account"}</h2></div><button type="button" className="icon-button" onClick={() => setModal(false)}><X size={19}/></button></div>
      <label>Platform<select value={form.platform} onChange={e => setForm({...form, platform:e.target.value})}>{platforms.map(p => <option key={p}>{p}</option>)}</select></label>
      <label>Account label<input required value={form.label} onChange={e => setForm({...form, label:e.target.value})} placeholder="e.g. Main gaming account"/></label>
      <label>Email or username<input value={form.email} onChange={e => setForm({...form, email:e.target.value})} placeholder="name@example.com or username"/></label>
      <label>Status<select value={form.status} onChange={e => setForm({...form, status:e.target.value as AccountStatus})}><option>Active</option><option>Needs review</option><option>Archived</option></select></label>
      <label>Notes<textarea rows={3} value={form.notes} onChange={e => setForm({...form, notes:e.target.value})} placeholder="Optional notes — never enter passwords or recovery codes."/></label>
      <div className="modal-actions"><button type="button" className="secondary" onClick={() => setModal(false)}>Cancel</button><button className="primary" type="submit"><Check size={16}/>{editing ? "Save changes" : "Add account"}</button></div>
    </form></div>}
    {toast && <div className="toast"><Check size={16}/>{toast}</div>}
  </div>;
}

function Stat({icon,label,value,note}:{icon:React.ReactNode,label:string,value:number,note:string}) {
  return <div className="panel stat-card"><div className="stat-top"><span>{label}</span><div className="stat-icon">{icon}</div></div><strong>{value}</strong><small>{note}</small></div>;
}
function EmptyState({onAdd,filtered=false}:{onAdd:()=>void,filtered?:boolean}) {
  return <div className="empty-state"><div className="empty-icon"><Users size={22}/></div><h3>{filtered ? "No matching accounts" : "Your inventory is empty"}</h3><p>{filtered ? "Try another search or status filter." : "Add an account record to start organizing your inventory."}</p>{!filtered && <button className="secondary" onClick={onAdd}><Plus size={16}/> Add account</button>}</div>;
}
function AccountTable({accounts,onEdit,onRemove}:{accounts:Account[],onEdit:(a:Account)=>void,onRemove:(id:string)=>void}) {
  return <div className="table-wrap"><table><thead><tr><th>ACCOUNT</th><th>PLATFORM</th><th>STATUS</th><th>ADDED</th><th></th></tr></thead><tbody>{accounts.map(a=><tr key={a.id}><td><div className="account-cell"><div className="platform-avatar">{a.platform.slice(0,1)}</div><div><b>{a.label}</b><span>{a.email || "No email / username added"}</span></div></div></td><td>{a.platform}</td><td><span className={`status status-${a.status.toLowerCase().replace(" ","-")}`}><i/>{a.status}</span></td><td>{new Date(a.createdAt).toLocaleDateString()}</td><td><div className="row-actions"><button title="Edit" onClick={()=>onEdit(a)}><Pencil size={15}/></button><button title="Remove" onClick={()=>onRemove(a.id)}><Trash2 size={15}/></button></div></td></tr>)}</tbody></table></div>;
}

export default App;
