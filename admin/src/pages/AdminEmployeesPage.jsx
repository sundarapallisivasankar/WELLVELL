import { useEffect, useMemo, useState } from "react";
import { FiArrowLeft, FiEdit2, FiPlus, FiTrash2 } from "react-icons/fi";
import { Link } from "react-router-dom";
import AdminModal from "@/components/admin/AdminModal";
import { inputClass } from "@/components/ui/FormField";
import {
  getEmployee,
  getEmployees,
  updateEmployee,
  createEmployeePortal,
  setEmployeePortalAccess,
  resetEmployeePortalPassword,
} from "@/services/adminService";

const blanks = {
  projects: {
    name: "",
    client: "",
    role: "",
    status: "active",
    contribution: "",
    score: "",
  },
  performanceReviews: {
    period: "",
    performanceScore: "",
    behaviourScore: "",
    communicationScore: "",
    strengths: "",
    improvements: "",
  },
  documents: { name: "", type: "", url: "" },
};

export default function AdminEmployeesPage() {
  const [items, setItems] = useState([]),
    [selected, setSelected] = useState(null),
    [loading, setLoading] = useState(true),
    [saving, setSaving] = useState(false),
    [tab, setTab] = useState("profile"),
    [search, setSearch] = useState(""),
    [statusFilter, setStatusFilter] = useState(""),
    [portalState, setPortalState] = useState({ busy: "", message: "", error: "", temporaryPassword: "" }),
    [error, setError] = useState("");
  const load = (force = false) => {
    setLoading(true);
    return getEmployees(undefined, { force })
      .then((r) => setItems(r.data ?? r ?? []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    load();
  }, []);
  const filteredItems = useMemo(() => items.filter((x) => (!statusFilter || x.status === statusFilter) && (!search || `${x.name} ${x.employeeId} ${x.personalEmail} ${x.jobTitle}`.toLowerCase().includes(search.toLowerCase()))), [items, search, statusFilter]);
  const edit = async (x) => {
    setSelected({ ...x, loading: true });
    setTab("profile");
    setError("");
    setPortalState({ busy: "", message: "", error: "", temporaryPassword: "" });
    try {
      const r = await getEmployee(x._id);
      const employee = r.data ?? r;
      setSelected({
        ...employee,
        projects: employee.projects || [],
        performanceReviews: employee.performanceReviews || [],
        documents: employee.documents || [],
        skillsText: (employee.skills || []).join(", "),
      });
    } catch (err) {
      setSelected(null);
      setError(err.message);
    }
  };
  const portalAction = async (name, action) => {
    setPortalState({ busy: name, message: "", error: "", temporaryPassword: "" });
    try {
      const response = await action();
      const payload = response.data ?? response;
      setPortalState({ busy: "", message: response.message || payload.message || "Portal updated successfully.", error: "", temporaryPassword: payload.temporaryPassword || "" });
      const refreshed = await getEmployee(selected._id, { force: true });
      const employee = refreshed.data ?? refreshed;
      setSelected((current) => ({ ...current, ...employee, projects: employee.projects || [], performanceReviews: employee.performanceReviews || [], documents: employee.documents || [], skillsText: (employee.skills || []).join(", ") }));
    } catch (actionError) {
      setPortalState({ busy: "", message: "", error: actionError.message, temporaryPassword: "" });
    }
  };
  const updateItem = (key, i, value) =>
    setSelected((s) => ({
      ...s,
      [key]: s[key].map((x, n) => (n === i ? { ...x, ...value } : x)),
    }));
  const removeItem = (key, i) =>
    setSelected((s) => ({ ...s, [key]: s[key].filter((_, n) => n !== i) }));
  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await updateEmployee(selected._id, {
        ...selected,
        skills: selected.skillsText
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
      });
      setSelected(null);
      await load(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };
  return (
    <div>
      <div className="mb-6">
        <Link
          to="/hiring"
          className="text-xs text-slate-500 flex gap-1 items-center"
        >
          <FiArrowLeft />
          Hiring
        </Link>
        <h1 className="text-2xl font-semibold mt-2">Employees</h1>
        <p className="text-sm text-slate-500 mt-1">
          Performance, projects, behaviour, documents and onboarding in one
          record.
        </p>
      </div>
      <div className="grid sm:grid-cols-[1fr_220px] gap-3 mb-4">
        <input className={inputClass} placeholder="Search name, ID, email or role" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className={inputClass} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option value="">All statuses</option>{["preboarding","active","on-leave","exited"].map((x)=><option key={x}>{x}</option>)}</select>
      </div>
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="p-5 space-y-3">
            {[1, 2, 3].map((x) => (
              <div
                key={x}
                className="h-16 rounded-xl bg-white/[.04] animate-pulse"
              />
            ))}
          </div>
        ) : filteredItems.length ? (
          filteredItems.map((x) => (
            <div
              key={x._id}
              role="group"
              tabIndex={0}
              onClick={() => edit(x)}
              onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); edit(x); } }}
              className="p-4 border-b border-white/5 flex flex-wrap gap-4 items-center cursor-pointer hover:bg-white/[.035] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-trace-400/50 transition-colors"
            >
              <div className="flex-1 min-w-48">
                <p className="font-medium">{x.name}</p>
                <p className="text-xs text-slate-500">
                  {x.employeeId} · {x.personalEmail}
                </p>
              </div>
              <div className="text-sm text-slate-400">
                <p>
                  {x.jobTitle} · {x.department}
                </p>
                <p className="text-xs text-slate-500">
                  {x.projects?.length || 0} projects · Score{" "}
                  {x.overallScore || 0}/100
                </p>
              </div>
              <span className="text-[10px] uppercase border border-white/10 rounded-full px-2 py-1">
                {x.status}
              </span>
              <button
                aria-label={`Edit ${x.name}`}
                onClick={(event) => { event.stopPropagation(); edit(x); }}
                className="h-9 w-9 grid place-items-center rounded-lg border border-white/10"
              >
                <FiEdit2 />
              </button>
            </div>
          ))
        ) : (
          <p className="p-10 text-center text-slate-500">
            Hired candidates will appear here.
          </p>
        )}
      </div>
      <AdminModal
        open={!!selected}
        onClose={() => setSelected(null)}
        title="Employee record"
        wide
      >
        {selected?.loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((x) => (
              <div
                key={x}
                className="h-16 rounded-xl bg-white/[.04] animate-pulse"
              />
            ))}
          </div>
        ) : (
          selected && (
            <form onSubmit={save} className="space-y-5">
              <div className="flex gap-2 overflow-x-auto">
                {[
                  "profile",
                  "projects",
                  "performance",
                  "documents",
                  "onboarding",
                ].map((x) => (
                  <button
                    type="button"
                    key={x}
                    onClick={() => setTab(x)}
                    className={tab === x ? "filter-pill-active" : "filter-pill"}
                  >
                    {x}
                  </button>
                ))}
              </div>
              {tab === "profile" && (
                <div className="space-y-3">
                  <div className="rounded-2xl border border-white/10 bg-white/[.025] p-4 space-y-4">
                    <div><p className="text-sm font-medium">Employee portal access</p><p className="text-xs text-slate-500 mt-1">{selected.portalUser ? `${selected.portalUser.email} · ${selected.portalUser.isActive ? 'Active' : 'Blocked'}` : 'No portal account'}{selected.referralCode ? ` · Referral ${selected.referralCode}` : ''}</p></div>
                    {!selected.portalUser ? <div className="grid sm:grid-cols-[1fr_auto] gap-3"><input type="email" className={inputClass} placeholder="Portal login email" value={selected.portalEmail ?? selected.workEmail ?? selected.personalEmail ?? ""} onChange={(e) => setSelected({ ...selected, portalEmail: e.target.value })}/><button disabled={!!portalState.busy} type="button" className="btn-primary !w-auto !rounded-xl" onClick={() => portalAction("create", () => createEmployeePortal(selected._id, { email: selected.portalEmail ?? selected.workEmail ?? selected.personalEmail }))}>{portalState.busy === "create" ? "Creating…" : "Create portal"}</button></div> : <div className="flex flex-wrap gap-2"><button disabled={!!portalState.busy} type="button" className="btn-secondary !rounded-xl" onClick={() => portalAction("access", () => setEmployeePortalAccess(selected._id, !selected.portalUser.isActive))}>{portalState.busy === "access" ? "Updating…" : selected.portalUser.isActive ? "Block access" : "Enable access"}</button><button disabled={!!portalState.busy} type="button" className="btn-secondary !rounded-xl" onClick={() => portalAction("reset", () => resetEmployeePortalPassword(selected._id))}>{portalState.busy === "reset" ? "Resetting…" : "Revoke sessions & reset password"}</button></div>}
                    <div aria-live="polite">{portalState.error && <p className="rounded-xl bg-red-500/10 border border-red-400/20 p-3 text-sm text-red-300">{portalState.error}</p>}{portalState.message && <p className="rounded-xl bg-emerald-500/10 border border-emerald-400/20 p-3 text-sm text-emerald-300">{portalState.message}</p>}{portalState.temporaryPassword && <div className="rounded-xl bg-amber-500/10 border border-amber-400/20 p-3 text-sm text-amber-200"><p>Temporary password (shown once):</p><div className="flex items-center gap-2 mt-2"><code className="font-mono font-semibold break-all">{portalState.temporaryPassword}</code><button type="button" className="btn-secondary !py-1.5 !px-3 !rounded-lg" onClick={() => navigator.clipboard.writeText(portalState.temporaryPassword)}>Copy</button></div></div>}</div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {[
                      ["jobTitle", "Job title"],
                      ["department", "Department"],
                      ["workEmail", "Work email"],
                      ["manager", "Manager"],
                      ["location", "Location"],
                    ].map(([k, l]) => (
                      <label key={k}>
                        <span className="text-sm">{l}</span>
                        <input
                          className={`${inputClass} mt-1`}
                          value={selected[k] || ""}
                          onChange={(e) =>
                            setSelected({ ...selected, [k]: e.target.value })
                          }
                        />
                      </label>
                    ))}
                    <label>
                      <span className="text-sm">Status</span>
                      <select
                        className={`${inputClass} mt-1`}
                        value={selected.status}
                        onChange={(e) =>
                          setSelected({ ...selected, status: e.target.value })
                        }
                      >
                        {["preboarding", "active", "on-leave", "exited"].map(
                          (x) => (
                            <option key={x}>{x}</option>
                          ),
                        )}
                      </select>
                    </label>
                    <label>
                      <span className="text-sm">Overall score</span>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        className={`${inputClass} mt-1`}
                        value={selected.overallScore ?? 0}
                        onChange={(e) =>
                          setSelected({
                            ...selected,
                            overallScore: Number(e.target.value),
                          })
                        }
                      />
                    </label>
                    <label>
                      <span className="text-sm">Skills</span>
                      <input
                        className={`${inputClass} mt-1`}
                        placeholder="React, Leadership, Communication"
                        value={selected.skillsText}
                        onChange={(e) =>
                          setSelected({
                            ...selected,
                            skillsText: e.target.value,
                          })
                        }
                      />
                    </label>
                  </div>
                  <textarea
                    className={inputClass}
                    rows="3"
                    placeholder="Behaviour and collaboration summary"
                    value={selected.behaviourSummary || ""}
                    onChange={(e) =>
                      setSelected({
                        ...selected,
                        behaviourSummary: e.target.value,
                      })
                    }
                  />
                  <textarea
                    className={inputClass}
                    rows="3"
                    placeholder="Internal notes"
                    value={selected.notes || ""}
                    onChange={(e) =>
                      setSelected({ ...selected, notes: e.target.value })
                    }
                  />
                </div>
              )}
              {tab === "projects" && (
                <Collection
                  title="Client and project history"
                  list={selected.projects}
                  add={() =>
                    setSelected({
                      ...selected,
                      projects: [...selected.projects, { ...blanks.projects }],
                    })
                  }
                  remove={(i) => removeItem("projects", i)}
                  render={(x, i) => (
                    <div className="grid sm:grid-cols-2 gap-2">
                      <input
                        required
                        className={inputClass}
                        placeholder="Project name"
                        value={x.name}
                        onChange={(e) =>
                          updateItem("projects", i, { name: e.target.value })
                        }
                      />
                      <input
                        className={inputClass}
                        placeholder="Client name"
                        value={x.client || ""}
                        onChange={(e) =>
                          updateItem("projects", i, { client: e.target.value })
                        }
                      />
                      <input
                        className={inputClass}
                        placeholder="Role"
                        value={x.role || ""}
                        onChange={(e) =>
                          updateItem("projects", i, { role: e.target.value })
                        }
                      />
                      <input
                        type="number"
                        min="0"
                        max="100"
                        className={inputClass}
                        placeholder="Project score"
                        value={x.score ?? ""}
                        onChange={(e) =>
                          updateItem("projects", i, {
                            score:
                              e.target.value === ""
                                ? undefined
                                : Number(e.target.value),
                          })
                        }
                      />
                      <textarea
                        className={`${inputClass} sm:col-span-2`}
                        placeholder="Contribution and outcome"
                        value={x.contribution || ""}
                        onChange={(e) =>
                          updateItem("projects", i, {
                            contribution: e.target.value,
                          })
                        }
                      />
                    </div>
                  )}
                />
              )}
              {tab === "performance" && (
                <Collection
                  title="Performance reviews"
                  list={selected.performanceReviews}
                  add={() =>
                    setSelected({
                      ...selected,
                      performanceReviews: [
                        ...selected.performanceReviews,
                        { ...blanks.performanceReviews },
                      ],
                    })
                  }
                  remove={(i) => removeItem("performanceReviews", i)}
                  render={(x, i) => (
                    <div className="grid sm:grid-cols-2 gap-2">
                      <input
                        required
                        className={inputClass}
                        placeholder="Review period, e.g. Q1 2027"
                        value={x.period}
                        onChange={(e) =>
                          updateItem("performanceReviews", i, {
                            period: e.target.value,
                          })
                        }
                      />
                      {[
                        ["performanceScore", "Performance score"],
                        ["behaviourScore", "Behaviour score"],
                        ["communicationScore", "Communication score"],
                      ].map(([k, l]) => (
                        <input
                          key={k}
                          required={k === "performanceScore"}
                          type="number"
                          min="0"
                          max="100"
                          className={inputClass}
                          placeholder={l}
                          value={x[k] ?? ""}
                          onChange={(e) =>
                            updateItem("performanceReviews", i, {
                              [k]:
                                e.target.value === ""
                                  ? undefined
                                  : Number(e.target.value),
                            })
                          }
                        />
                      ))}
                      <textarea
                        className={inputClass}
                        placeholder="Strengths"
                        value={x.strengths || ""}
                        onChange={(e) =>
                          updateItem("performanceReviews", i, {
                            strengths: e.target.value,
                          })
                        }
                      />
                      <textarea
                        className={inputClass}
                        placeholder="Areas to improve"
                        value={x.improvements || ""}
                        onChange={(e) =>
                          updateItem("performanceReviews", i, {
                            improvements: e.target.value,
                          })
                        }
                      />
                    </div>
                  )}
                />
              )}
              {tab === "documents" && (
                <Collection
                  title="Secure document references"
                  list={selected.documents}
                  add={() =>
                    setSelected({
                      ...selected,
                      documents: [
                        ...selected.documents,
                        { ...blanks.documents },
                      ],
                    })
                  }
                  remove={(i) => removeItem("documents", i)}
                  render={(x, i) => (
                    <div className="grid sm:grid-cols-2 gap-2">
                      <input
                        required
                        className={inputClass}
                        placeholder="Document name"
                        value={x.name}
                        onChange={(e) =>
                          updateItem("documents", i, { name: e.target.value })
                        }
                      />
                      <input
                        className={inputClass}
                        placeholder="Type, e.g. Agreement"
                        value={x.type || ""}
                        onChange={(e) =>
                          updateItem("documents", i, { type: e.target.value })
                        }
                      />
                      <input
                        required
                        type="url"
                        className={`${inputClass} sm:col-span-2`}
                        placeholder="Private HTTPS storage URL"
                        value={x.url}
                        onChange={(e) =>
                          updateItem("documents", i, { url: e.target.value })
                        }
                      />
                    </div>
                  )}
                />
              )}
              {tab === "onboarding" && (
                <div>
                  {selected.onboarding.map((x, i) => (
                    <label
                      key={i}
                      className="flex items-center gap-3 border-b border-white/5 py-3 text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={x.completed}
                        onChange={(e) => {
                          const a = [...selected.onboarding];
                          a[i] = {
                            ...x,
                            completed: e.target.checked,
                            completedAt: e.target.checked ? new Date() : null,
                          };
                          setSelected({ ...selected, onboarding: a });
                        }}
                      />
                      {x.label}
                    </label>
                  ))}
                </div>
              )}
              {error && <p className="text-sm text-red-400">{error}</p>}
              <button disabled={saving} className="btn-primary w-full">
                {saving ? "Saving employee…" : "Save employee record"}
              </button>
            </form>
          )
        )}
      </AdminModal>
    </div>
  );
}

function Collection({ title, list, add, remove, render }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-3">
        <h3 className="font-semibold">{title}</h3>
        <button
          type="button"
          onClick={add}
          className="btn-secondary !px-3 !py-2"
        >
          <FiPlus />
          Add
        </button>
      </div>
      <div className="space-y-3">
        {list.length ? (
          list.map((x, i) => (
            <div
              key={x._id || i}
              className="relative rounded-xl border border-white/10 p-3"
            >
              {render(x, i)}
              <button
                type="button"
                aria-label="Remove"
                onClick={() => remove(i)}
                className="absolute right-2 top-2 text-red-400"
              >
                <FiTrash2 />
              </button>
            </div>
          ))
        ) : (
          <p className="text-sm text-slate-500 text-center py-6">
            Nothing added yet.
          </p>
        )}
      </div>
    </div>
  );
}
