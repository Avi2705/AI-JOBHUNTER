import React, { useEffect, useState } from "react";
import { adminService } from "../services/adminService";
import { contentService } from "../services/contentService";
import OAuthSettings from "../components/Admin/OAuthSettings";

// ── Modal shell ───────────────────────────────────────────────────────────────
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex justify-between items-center px-6 py-4 border-b border-base-200">
          <h3 className="text-base font-semibold text-gray-800">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700">
            <i className="fa-solid fa-xmark text-sm" />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

function ConfirmModal({ item, onConfirm, onCancel }: { item: any; onConfirm: () => void; onCancel: () => void }) {
  return (
    <Modal title="Confirm Delete" onClose={onCancel}>
      <p className="text-gray-500 text-sm mb-6">
        Delete <span className="font-semibold text-gray-800">"{item.name}"</span>?{" "}
        {item.type !== "job" && <span className="text-red-500">This will remove all associated data.</span>}
      </p>
      <div className="flex gap-3 justify-end">
        <button onClick={onCancel}  className="btn btn-ghost btn-sm">Cancel</button>
        <button onClick={onConfirm} className="btn btn-error btn-sm text-white">Delete</button>
      </div>
    </Modal>
  );
}

function AddUserModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [form, setForm]   = useState({ name: "", email: "", password: "" });
  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState("");
  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(""); setSaving(true);
    try { await adminService.createUser(form); onSuccess(); onClose(); }
    catch (err: any) { setError(err?.message || "Failed to create user"); }
    setSaving(false);
  };
  return (
    <Modal title="Add New User" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {[{ label:"Full Name", name:"name", type:"text", ph:"John Doe" },
          { label:"Email",     name:"email", type:"email", ph:"john@example.com" },
          { label:"Password",  name:"password", type:"password", ph:"Min 6 chars" }
        ].map((f) => (
          <div key={f.name} className="form-control">
            <label className="label pb-1"><span className="label-text font-medium">{f.label}</span></label>
            <input name={f.name} type={f.type} value={(form as any)[f.name]} onChange={onChange}
              required placeholder={f.ph} className="input input-bordered input-sm w-full" />
          </div>
        ))}
        {error && <div className="alert alert-error py-2 text-xs">{error}</div>}
        <div className="flex gap-3 justify-end pt-1">
          <button type="button" onClick={onClose} className="btn btn-ghost btn-sm">Cancel</button>
          <button type="submit" disabled={saving} className="btn btn-primary btn-sm text-white">
            {saving ? <><span className="loading loading-spinner loading-xs" /> Creating…</> : "Create User"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function AddCompanyModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [form, setForm] = useState({ companyName: "", email: "", password: "", companySize: "" });
  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState("");
  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(""); setSaving(true);
    try { await adminService.createCompany(form); onSuccess(); onClose(); }
    catch (err: any) { setError(err?.message || "Failed to create company"); }
    setSaving(false);
  };
  return (
    <Modal title="Add New Company" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {[{ label:"Company Name", name:"companyName", type:"text", ph:"Acme Inc." },
          { label:"Email",        name:"email",       type:"email", ph:"hr@acme.com" },
          { label:"Password",     name:"password",    type:"password", ph:"Min 6 chars" }
        ].map((f) => (
          <div key={f.name} className="form-control">
            <label className="label pb-1"><span className="label-text font-medium">{f.label}</span></label>
            <input name={f.name} type={f.type} value={(form as any)[f.name]} onChange={onChange}
              required placeholder={f.ph} className="input input-bordered input-sm w-full" />
          </div>
        ))}
        <div className="form-control">
          <label className="label pb-1"><span className="label-text font-medium">Company Size</span></label>
          <select name="companySize" value={form.companySize} onChange={onChange} className="select select-bordered select-sm w-full">
            <option value="">Select size</option>
            {["1-10","11-50","51-200","201-500","500+"].map((s) => <option key={s} value={s}>{s} employees</option>)}
          </select>
        </div>
        {error && <div className="alert alert-error py-2 text-xs">{error}</div>}
        <div className="flex gap-3 justify-end pt-1">
          <button type="button" onClick={onClose} className="btn btn-ghost btn-sm">Cancel</button>
          <button type="submit" disabled={saving} className="btn btn-primary btn-sm text-white">
            {saving ? <><span className="loading loading-spinner loading-xs" /> Creating…</> : "Create Company"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const [activeTab,      setActiveTab]     = useState("jobSeekers");
  const [jobSeekers,     setJobSeekers]    = useState<any[]>([]);
  const [companies,      setCompanies]     = useState<any[]>([]);
  const [jobs,           setJobs]          = useState<any[]>([]);
  const [externalJobs,   setExternalJobs]  = useState<any[]>([]);
  const [stats,          setStats]         = useState<any>(null);
  const [syncStats,      setSyncStats]     = useState<any>(null);
  const [loading,        setLoading]       = useState(false);
  const [syncTriggered,  setSyncTriggered] = useState(false);
  const [syncLoading,    setSyncLoading]   = useState(false);
  const [syncResult,     setSyncResult]    = useState<any>(null);
  const [confirmDelete,  setConfirmDelete] = useState<any>(null);
  const [showAddUser,    setShowAddUser]   = useState(false);
  const [showAddCo,      setShowAddCo]     = useState(false);
  const [error,          setError]         = useState("");

  useEffect(() => { fetchStats(); fetchJobSeekers(); fetchSyncStats(); }, []);
  useEffect(() => {
    if      (activeTab === "jobSeekers") fetchJobSeekers();
    else if (activeTab === "companies")  fetchCompanies();
    else if (activeTab === "jobs")       fetchJobs();
  }, [activeTab]);

  const fetchStats      = async () => { try { const r = await adminService.getStats();            setStats(r.data);     } catch {} };
  const fetchSyncStats  = async () => { try { const r = await adminService.getSyncStats();        setSyncStats(r.data); } catch {} };
  const fetchJobSeekers = async () => { setLoading(true); try { const r = await adminService.getAllUsers("jobSeeker"); setJobSeekers(r.data || []); } catch (e: any) { setError(e?.message || "Failed"); } setLoading(false); };
  const fetchCompanies  = async () => {
    setLoading(true);
    try {
      // Use the /companies endpoint — includes both employer users AND external job companies
      const r = await contentService.getCompanies();
      setCompanies((r.data as any[]) || []);
    } catch (e: any) { setError(e?.message || "Failed"); }
    setLoading(false);
  };
  const fetchJobs = async () => {
    setLoading(true);
    try {
      const res = await adminService.getAllJobs();
      // getAllJobs returns { internal, external, totalInternal, totalExternal }
      const data = res.data as any;
      setJobs(data?.internal || []);
      setExternalJobs(data?.external || []);
    } catch (e: any) { setError(e?.message || "Failed"); }
    setLoading(false);
  };

  const triggerSync = async () => {
    setSyncLoading(true);
    setSyncTriggered(true);
    setSyncResult(null);
    try {
      const res = await adminService.triggerSync();
      setSyncResult(res.data);
      fetchSyncStats();
      fetchStats();
    } catch (e: any) {
      setSyncResult({ error: e?.message || "Sync failed" });
    } finally {
      setSyncLoading(false);
      // Allow re-triggering after 10s
      setTimeout(() => setSyncTriggered(false), 10000);
    }
  };

  const [resetingAI, setResetingAI] = useState(false);

  const handleResetAI = async () => {
    setResetingAI(true);
    try {
      const res = await adminService.resetAiLimits();
      setError("");
      alert(`AI limits reset for ${(res.data as any)?.updated ?? "all"} users.`);
    } catch (e: any) {
      setError(e?.message || "Failed to reset AI limits");
    }
    setResetingAI(false);
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      if (confirmDelete.type === "job") { await adminService.deleteJob(confirmDelete.id);  fetchJobs(); }
      else                               { await adminService.deleteUser(confirmDelete.id); activeTab === "jobSeekers" ? fetchJobSeekers() : fetchCompanies(); }
      fetchStats();
    } catch (e: any) { setError(e?.message || "Delete failed"); }
    setConfirmDelete(null);
  };

  const TABS = [
    { key: "jobSeekers", label: "Job Seekers", icon: "fa-user"      },
    { key: "companies",  label: "Companies",   icon: "fa-building"  },
    { key: "jobs",       label: "Jobs",        icon: "fa-briefcase" },
    { key: "oauth",      label: "OAuth",       icon: "fa-key"       },
  ];

  const STAT_CARDS = [
    { value: stats?.totalJobSeekers,               label: "Job Seekers",    icon: "fa-user",        color: "text-blue-600",   bg: "bg-blue-50"   },
    { value: stats?.totalEmployers,                label: "Companies",      icon: "fa-building",    color: "text-green-600",  bg: "bg-green-50"  },
    { value: stats?.totalJobs,                     label: "Manual Jobs",    icon: "fa-pen-to-square",color: "text-orange-600", bg: "bg-orange-50" },
    { value: stats?.totalExternalJobs ?? syncStats?.total, label: "External Jobs", icon: "fa-globe", color: "text-purple-600", bg: "bg-purple-50" },
  ];

  return (
    <div className="mt-20 px-4 sm:px-8 xl:px-20 min-h-screen bg-base-200 pb-16">
      {error && (
        <div className="alert alert-error mt-4 py-2.5 text-sm justify-between">
          <span>{error}</span>
          <button onClick={() => setError("")}><i className="fa-solid fa-xmark" /></button>
        </div>
      )}

      {/* Header */}
      <div className="py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-sm text-gray-400 mt-0.5">Manage users, companies, jobs and platform settings</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setShowAddUser(true)} className="btn btn-sm gap-2 bg-blue-600 hover:bg-blue-700 text-white border-0 whitespace-nowrap">
            <i className="fa-solid fa-user-plus" /> Add User
          </button>
          <button onClick={() => setShowAddCo(true)} className="btn btn-sm gap-2 bg-gray-800 hover:bg-gray-900 text-white border-0 whitespace-nowrap">
            <i className="fa-solid fa-building" /> Add Company
          </button>
          <button onClick={handleResetAI} disabled={resetingAI} className="btn btn-sm gap-2 bg-amber-500 hover:bg-amber-600 text-white border-0 whitespace-nowrap">
            {resetingAI
              ? <span className="loading loading-spinner loading-xs" />
              : <i className="fa-solid fa-rotate" />}
            Reset AI Limits
          </button>
        </div>
      </div>

      {/* Stat cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {STAT_CARDS.map((s) => (
            <div key={s.label} className="bg-white border border-base-200 rounded-2xl p-5 shadow-sm flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${s.bg}`}>
                <i className={`fa-solid ${s.icon} text-xl ${s.color}`} />
              </div>
              <div className="min-w-0">
                <p className={`text-2xl font-bold ${s.color}`}>{s.value ?? "—"}</p>
                <p className="text-xs text-gray-400 mt-0.5 truncate">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sync card */}
      <div className="bg-white border border-base-200 rounded-2xl p-5 shadow-sm mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center shrink-0">
              <i className={`fa-solid fa-rotate text-purple-600 text-xl ${syncLoading ? "animate-spin" : ""}`} />
            </div>
            <div>
              <p className="font-semibold text-gray-800 text-sm">External Job Sync</p>
              {syncStats ? (
                <p className="text-xs text-gray-400 mt-0.5">
                  <b className="text-gray-700">{syncStats.total}</b> external jobs &nbsp;·&nbsp;
                  <b className="text-gray-700">{syncStats.recentlySynced}</b> synced in 24h
                </p>
              ) : (
                <p className="text-xs text-gray-400">Loading stats…</p>
              )}
              {syncStats?.bySource?.length > 0 && (
                <div className="flex gap-1.5 mt-1.5 flex-wrap">
                  {syncStats.bySource.map((s: any) => (
                    <span key={s._id} className="badge badge-ghost badge-sm text-xs">
                      {s._id}: {s.count}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <button
            onClick={triggerSync}
            disabled={syncLoading || syncTriggered}
            className="btn btn-sm gap-2 bg-purple-600 hover:bg-purple-700 text-white border-0 disabled:bg-gray-300 disabled:text-gray-500 shrink-0"
          >
            {syncLoading ? (
              <><span className="loading loading-spinner loading-xs" /> Syncing…</>
            ) : (
              <><i className="fa-solid fa-rotate" /> Trigger Sync</>
            )}
          </button>
        </div>

        {/* Sync result */}
        {syncLoading && (
          <div className="mt-4 p-3 bg-purple-50 rounded-xl border border-purple-100">
            <p className="text-xs text-purple-700 font-medium">
              <i className="fa-solid fa-circle-notch fa-spin mr-2" />
              Fetching jobs from all sources… this may take 30–60 seconds.
            </p>
          </div>
        )}
        {syncResult && !syncLoading && (
          <div className={`mt-4 p-3 rounded-xl border text-xs ${
            syncResult.error
              ? "bg-red-50 border-red-100 text-red-700"
              : "bg-green-50 border-green-100 text-green-700"
          }`}>
            {syncResult.error ? (
              <p><i className="fa-solid fa-circle-xmark mr-2" />{syncResult.error}</p>
            ) : (
              <>
                <p className="font-semibold mb-1">
                  <i className="fa-solid fa-circle-check mr-2" />
                  Sync complete — {syncResult.stats?.total ?? 0} total external jobs
                </p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {Object.entries(syncResult.results ?? {}).map(([src, status]) => (
                    <span key={src} className={`px-2 py-0.5 rounded-full font-medium ${
                      status === "ok"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-600"
                    }`}>
                      {src}: {status === "ok" ? "✓" : "✗"}
                    </span>
                  ))}
                </div>
                {Object.keys(syncResult.errors ?? {}).length > 0 && (
                  <div className="mt-2">
                    <p className="text-red-600 font-medium">Errors:</p>
                    {Object.entries(syncResult.errors).map(([src, msg]: any) => (
                      <p key={src} className="text-red-500">{src}: {msg}</p>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-base-200 mb-6 overflow-x-auto">
        {TABS.map((t) => (
          <button key={t.key} onClick={() => setActiveTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === t.key ? "border-b-2 border-primary text-primary" : "text-gray-500 hover:text-gray-800"
            }`}>
            <i className={`fa-solid ${t.icon} text-xs`} />{t.label}
          </button>
        ))}
      </div>

      {/* OAuth tab */}
      {activeTab === "oauth" && <OAuthSettings />}

      {/* Table tabs */}
      {activeTab !== "oauth" && (
        loading ? (
          <div className="flex justify-center py-20">
            <span className="loading loading-spinner loading-lg text-primary" />
          </div>
        ) : (
          <div className="bg-white border border-base-200 rounded-2xl shadow-sm overflow-x-auto">
            {activeTab === "jobSeekers" && (
              <table className="table table-sm w-full">
                <thead className="bg-base-200 text-xs text-gray-500 uppercase">
                  <tr><th>Profile</th><th>Name</th><th>Email</th><th>Location</th><th>Skills</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {jobSeekers.length === 0
                    ? <tr><td colSpan={6} className="text-center py-14 text-gray-400">No job seekers found</td></tr>
                    : jobSeekers.map((u) => (
                      <tr key={u._id} className="hover:bg-base-100">
                        <td><div className="avatar"><div className="w-8 h-8 rounded-full"><img src={u.userProfile?.profilePicture} alt="" /></div></div></td>
                        <td className="font-medium">{u.userProfile?.name || "—"}</td>
                        <td className="text-gray-400">{u.email}</td>
                        <td className="text-gray-400">{u.userProfile?.location || "—"}</td>
                        <td><div className="flex flex-wrap gap-1">{u.userProfile?.skills?.slice(0,3).map((s: string, i: number) => <span key={i} className="badge badge-ghost text-xs">{s}</span>)}</div></td>
                        <td><button onClick={() => setConfirmDelete({ type:"user", id:u._id, name:u.userProfile?.name||u.email })} className="btn btn-xs bg-red-50 hover:bg-red-100 text-red-600 border border-red-200">Delete</button></td>
                      </tr>
                    ))}
                </tbody>
              </table>
            )}
            {activeTab === "companies" && (
              <table className="table table-sm w-full">
                <thead className="bg-base-200 text-xs text-gray-500 uppercase">
                  <tr><th>Logo</th><th>Company</th><th>Size</th><th>Jobs</th><th>Source</th></tr>
                </thead>
                <tbody>
                  {companies.length === 0
                    ? <tr><td colSpan={5} className="text-center py-14 text-gray-400">No companies found</td></tr>
                    : companies.map((c: any, i: number) => (
                      <tr key={c._id ?? i} className="hover:bg-base-100">
                        <td>
                          <div className="avatar">
                            <div className="w-8 h-8 rounded-lg overflow-hidden bg-base-200 flex items-center justify-center">
                              {c.companyLogo
                                ? <img src={c.companyLogo} alt={c.companyName} className="object-contain w-full h-full" />
                                : <i className="fa-solid fa-building text-gray-400 text-xs" />
                              }
                            </div>
                          </div>
                        </td>
                        <td className="font-medium text-gray-800">{c.companyName || "—"}</td>
                        <td className="text-gray-500 text-xs">{c.companySize || "—"}</td>
                        <td>
                          <span className="badge badge-ghost text-xs">{c.jobCount ?? 0} jobs</span>
                        </td>
                        <td>
                          <span className={`badge text-xs ${c.source === "internal" ? "bg-green-100 text-green-700 border-0" : "bg-blue-100 text-blue-700 border-0"}`}>
                            {c.source === "internal" ? "Direct" : "External"}
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            )}
            {activeTab === "jobs" && (
              <div>
                {/* Internal jobs section */}
                <div className="px-5 py-3 bg-green-50 border-b border-green-100 flex items-center justify-between">
                  <span className="text-xs font-semibold text-green-700 flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-green-500 rounded-full" />
                    Manual Jobs ({jobs.length})
                  </span>
                </div>
                {jobs.length === 0 ? (
                  <p className="text-center py-8 text-gray-400 text-sm">No manually posted jobs.</p>
                ) : (
                  <table className="table table-sm w-full">
                    <thead className="bg-base-200 text-xs text-gray-500 uppercase">
                      <tr><th>Title</th><th>Company</th><th>Location</th><th>Type</th><th>Status</th><th>Action</th></tr>
                    </thead>
                    <tbody>
                      {jobs.map((j) => (
                        <tr key={j._id} className="hover:bg-base-100">
                          <td className="font-medium text-gray-800">
                            {j.title}
                            <span className="ml-2 badge badge-xs bg-green-100 text-green-700 border-0">Manual</span>
                          </td>
                          <td><div className="flex items-center gap-2"><div className="avatar"><div className="w-6 h-6 rounded"><img src={j.employer?.userProfile?.companyLogo} alt="" /></div></div><span className="text-gray-500 text-xs">{j.employer?.userProfile?.companyName||"—"}</span></div></td>
                          <td className="text-gray-500 text-xs">{j.location||"—"}</td>
                          <td><span className="badge badge-ghost text-xs">{j.type}</span></td>
                          <td><span className={`badge text-xs badge-outline ${j.active?"badge-success":"badge-error"}`}>{j.active?"Active":"Inactive"}</span></td>
                          <td><button onClick={() => setConfirmDelete({ type:"job", id:j._id, name:j.title })} className="btn btn-xs bg-red-50 hover:bg-red-100 text-red-600 border border-red-200">Delete</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {/* External jobs section */}
                <div className="px-5 py-3 bg-blue-50 border-y border-blue-100 flex items-center justify-between mt-4">
                  <span className="text-xs font-semibold text-blue-700 flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-blue-500 rounded-full" />
                    External Jobs ({externalJobs.length}) — from job boards
                  </span>
                  <span className="text-xs text-blue-500">Read-only · Cannot be deleted</span>
                </div>
                {externalJobs.length === 0 ? (
                  <p className="text-center py-8 text-gray-400 text-sm">No external jobs yet. Use "Trigger Sync" above.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="table table-sm w-full">
                      <thead className="bg-base-200 text-xs text-gray-500 uppercase">
                        <tr><th>Title</th><th>Company</th><th>Location</th><th>Source</th><th>Type</th><th>Posted</th></tr>
                      </thead>
                      <tbody>
                        {externalJobs.slice(0, 100).map((j) => (
                          <tr key={j._id} className="hover:bg-base-100">
                            <td className="font-medium text-gray-800">
                              {j.title}
                              <span className="ml-2 badge badge-xs bg-blue-100 text-blue-700 border-0">External</span>
                            </td>
                            <td className="text-gray-500 text-xs">{j.employer?.userProfile?.companyName||"—"}</td>
                            <td className="text-gray-500 text-xs">{j.location||"—"}</td>
                            <td><span className="badge badge-ghost text-xs capitalize">{j.source}</span></td>
                            <td><span className="badge badge-ghost text-xs">{j.type}</span></td>
                            <td className="text-gray-400 text-xs">{j.datePosted ? new Date(j.datePosted).toLocaleDateString() : "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {externalJobs.length > 100 && (
                      <p className="text-center py-3 text-xs text-gray-400">Showing 100 of {externalJobs.length} external jobs</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )
      )}

      {confirmDelete && <ConfirmModal item={confirmDelete} onConfirm={handleDelete} onCancel={() => setConfirmDelete(null)} />}
      {showAddUser   && <AddUserModal    onClose={() => setShowAddUser(false)} onSuccess={() => { fetchStats(); setActiveTab("jobSeekers"); }} />}
      {showAddCo     && <AddCompanyModal onClose={() => setShowAddCo(false)}   onSuccess={() => { fetchStats(); setActiveTab("companies"); }} />}
    </div>
  );
}
