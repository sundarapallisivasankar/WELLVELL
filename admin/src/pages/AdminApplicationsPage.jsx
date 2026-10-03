import { useCallback, useEffect, useState } from "react";
import { FiArrowLeft, FiCalendar, FiMail, FiUserCheck } from "react-icons/fi";
import { Link } from "react-router-dom";
import AdminModal from "@/components/admin/AdminModal";
import { inputClass } from "@/components/ui/FormField";
import {
  addApplicationInterview,
  getApplication,
  getApplications,
  getHiringJobs,
  hireApplication,
  sendApplicationEmail,
  updateApplication,
  updateEmployeeApplicationFields,
} from "@/services/adminService";

const STATUSES = [
  "new",
  "under-review",
  "shortlisted",
  "interview",
  "selected",
  "hired",
  "rejected",
  "not-selected",
  "on-hold",
  "withdrawn",
  "spam",
];
const badge = {
  new: "text-signal-300 border-signal-400/30",
  shortlisted: "text-trace-300 border-trace-400/30",
  selected: "text-circuit-300 border-circuit-400/30",
  hired: "text-circuit-300 border-circuit-400/30",
  rejected: "text-red-300 border-red-400/30",
  "not-selected": "text-red-300 border-red-400/30",
};
export default function AdminApplicationsPage() {
  const [items, setItems] = useState([]),
    [jobs, setJobs] = useState([]),
    [pagination, setPagination] = useState({ page: 1, pages: 1 }),
    [filter, setFilter] = useState({
      search: "",
      status: "",
      job: "",
      page: 1,
    }),
    [selected, setSelected] = useState(null),
    [loading, setLoading] = useState(true),
    [detailLoading, setDetailLoading] = useState(false),
    [tab, setTab] = useState("review"),
    [form, setForm] = useState({}),
    [actionState, setActionState] = useState({ busy: false, error: "", message: "" });
  const load = useCallback(() => {
    setLoading(true);
    getApplications(filter)
      .then((r) => {
        setItems(r.data || []);
        setPagination(r.pagination || {});
      })
      .finally(() => setLoading(false));
  }, [filter]);
  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);
  useEffect(() => {
    getHiringJobs().then((r) => setJobs(r.data ?? r ?? []));
  }, []);
  const open = async (id) => {
    setSelected({ _id: id, name: "Loading application…" });
    setDetailLoading(true);
    try {
      const r = await getApplication(id);
      const application = r.data ?? r;
      setSelected(application);
      setForm({ applicationFieldKeys: application.employee?.applicationFields?.map((field) => field.key) || [] });
      setActionState({ busy: false, error: "", message: "" });
      setTab("review");
    } catch {
      setSelected(null);
    } finally {
      setDetailLoading(false);
    }
  };
  const update = async (data) => {
    await updateApplication(selected._id, data);
    const r = await getApplication(selected._id);
    setSelected(r.data ?? r);
    load();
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
        <h1 className="text-2xl font-semibold mt-2">Applications</h1>
      </div>
      <div className="glass-card p-4 grid md:grid-cols-3 gap-3 mb-5">
        <input
          className={inputClass}
          placeholder="Search name or email"
          value={filter.search}
          onChange={(e) =>
            setFilter({ ...filter, search: e.target.value, page: 1 })
          }
        />
        <select
          className={inputClass}
          value={filter.status}
          onChange={(e) =>
            setFilter({ ...filter, status: e.target.value, page: 1 })
          }
        >
          <option value="">All stages</option>
          {STATUSES.map((x) => (
            <option key={x} value={x}>
              {x.replaceAll("-", " ")}
            </option>
          ))}
        </select>
        <select
          className={inputClass}
          value={filter.job}
          onChange={(e) =>
            setFilter({ ...filter, job: e.target.value, page: 1 })
          }
        >
          <option value="">All jobs</option>
          {jobs.map((j) => (
            <option key={j._id} value={j._id}>
              {j.title}
            </option>
          ))}
        </select>
      </div>
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="p-5 space-y-3">
            {[1, 2, 3, 4].map((x) => (
              <div
                key={x}
                className="h-16 rounded-xl bg-white/[.04] animate-pulse"
              />
            ))}
          </div>
        ) : items.length ? (
          items.map((a) => (
            <button
              key={a._id}
              onClick={() => open(a._id)}
              className="w-full p-4 border-b border-white/5 flex flex-wrap items-center gap-4 text-left hover:bg-white/[.03]"
            >
              <div className="flex-1 min-w-48">
                <p className="font-medium">{a.name}</p>
                <p className="text-xs text-slate-500 mt-1">{a.email}</p>
              </div>
              <p className="text-sm text-slate-400 flex-1 min-w-40">
                {a.jobSnapshot?.title}
              </p>
              <p className="text-xs text-slate-500">
                {new Date(a.createdAt).toLocaleDateString()}
              </p>
              <span
                className={`text-[10px] uppercase font-mono border rounded-full px-2 py-1 ${badge[a.status] || "border-white/10 text-slate-400"}`}
              >
                {a.status.replaceAll("-", " ")}
              </span>
            </button>
          ))
        ) : (
          <p className="p-10 text-center text-slate-500">
            No matching applications.
          </p>
        )}
      </div>
      {pagination.pages > 1 && (
        <div className="flex justify-center items-center gap-3 mt-5">
          <button
            className="btn-secondary !py-2"
            disabled={pagination.page <= 1}
            onClick={() => setFilter({ ...filter, page: filter.page - 1 })}
          >
            Previous
          </button>
          <span className="text-sm text-slate-500">
            {pagination.page} / {pagination.pages}
          </span>
          <button
            className="btn-secondary !py-2"
            disabled={pagination.page >= pagination.pages}
            onClick={() => setFilter({ ...filter, page: filter.page + 1 })}
          >
            Next
          </button>
        </div>
      )}
      <AdminModal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.name || "Application"}
        wide
      >
        {detailLoading ? (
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
            <div>
              <div className="flex gap-2 overflow-x-auto pb-4">
                {["review", "interview", "email", "hire"].map((x) => (
                  <button
                    key={x}
                    className={tab === x ? "filter-pill-active" : "filter-pill"}
                    onClick={() => setTab(x)}
                  >
                    {x}
                  </button>
                ))}
              </div>
              {tab === "review" && (
                <div className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-3 text-sm">
                    <p>
                      <span className="text-slate-500">Email</span>
                      <br />
                      {selected.email}
                    </p>
                    <p>
                      <span className="text-slate-500">Phone</span>
                      <br />
                      {selected.phone || "—"}
                    </p>
                    <p>
                      <span className="text-slate-500">Job</span>
                      <br />
                      {selected.jobSnapshot.title}
                    </p>
                    <p>
                      <span className="text-slate-500">Applied</span>
                      <br />
                      {new Date(selected.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="space-y-3">
                    {selected.answers.map((a) => (
                      <div
                        key={a.key}
                        className="rounded-xl border border-white/10 p-3"
                      >
                        <p className="text-xs text-slate-500">{a.label}</p>
                        <p className="text-sm mt-1 whitespace-pre-line">
                          {Array.isArray(a.value)
                            ? a.value.join(", ")
                            : String(a.value)}
                        </p>
                      </div>
                    ))}
                  </div>
                  <label className="block">
                    <span className="text-sm">Stage</span>
                    <select
                      className={`${inputClass} mt-2`}
                      value={selected.status}
                      onChange={(e) => update({ status: e.target.value })}
                    >
                      {STATUSES.map((x) => (
                        <option key={x} value={x}>
                          {x.replaceAll("-", " ")}
                        </option>
                      ))}
                    </select>
                  </label>
                  {selected.deleteAt && (
                    <p className="text-xs text-amber-300">
                      Personal data scheduled for deletion after{" "}
                      {new Date(selected.deleteAt).toLocaleString()}.
                    </p>
                  )}
                  <label className="block">
                    <span className="text-sm">Private HR notes</span>
                    <textarea
                      className={`${inputClass} mt-2`}
                      rows="4"
                      value={form.hrNotes ?? selected.hrNotes ?? ""}
                      onChange={(e) =>
                        setForm({ ...form, hrNotes: e.target.value })
                      }
                    />
                  </label>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <select
                      className={inputClass}
                      value={form.rating ?? selected.evaluation?.rating ?? ""}
                      onChange={(e) =>
                        setForm({ ...form, rating: e.target.value })
                      }
                    >
                      <option value="">No rating</option>
                      {[1, 2, 3, 4, 5].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                    <select
                      className={inputClass}
                      value={
                        form.recommendation ??
                        selected.evaluation?.recommendation ??
                        ""
                      }
                      onChange={(e) =>
                        setForm({ ...form, recommendation: e.target.value })
                      }
                    >
                      <option value="">No recommendation</option>
                      {["strong-yes", "yes", "maybe", "no", "strong-no"].map(
                        (x) => (
                          <option key={x}>{x}</option>
                        ),
                      )}
                    </select>
                  </div>
                  <button
                    className="btn-primary"
                    onClick={() =>
                      update({
                        hrNotes: form.hrNotes ?? selected.hrNotes,
                        evaluation: {
                          rating: form.rating || selected.evaluation?.rating,
                          recommendation:
                            form.recommendation ??
                            selected.evaluation?.recommendation,
                          notes: "",
                        },
                      })
                    }
                  >
                    Save review
                  </button>
                </div>
              )}
              {tab === "interview" && (
                <form
                  className="space-y-3"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await addApplicationInterview(selected._id, form);
                    await open(selected._id);
                  }}
                >
                  <p className="text-sm text-slate-400">
                    Schedule an interview and keep its details in the candidate
                    timeline.
                  </p>
                  <input
                    required
                    className={inputClass}
                    placeholder="Round name"
                    onChange={(e) =>
                      setForm({ ...form, round: e.target.value })
                    }
                  />
                  <input
                    required
                    type="datetime-local"
                    className={inputClass}
                    onChange={(e) =>
                      setForm({ ...form, scheduledAt: e.target.value })
                    }
                  />
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input
                      className={inputClass}
                      placeholder="Timezone"
                      onChange={(e) =>
                        setForm({ ...form, timezone: e.target.value })
                      }
                    />
                    <select
                      className={inputClass}
                      onChange={(e) =>
                        setForm({ ...form, mode: e.target.value })
                      }
                      defaultValue="video"
                    >
                      <option>video</option>
                      <option>phone</option>
                      <option>onsite</option>
                    </select>
                  </div>
                  <input
                    className={inputClass}
                    type="url"
                    placeholder="Meeting link"
                    onChange={(e) =>
                      setForm({ ...form, meetingLink: e.target.value })
                    }
                  />
                  <textarea
                    className={inputClass}
                    placeholder="Candidate instructions"
                    rows="3"
                    onChange={(e) =>
                      setForm({ ...form, instructions: e.target.value })
                    }
                  />
                  <button className="btn-primary">
                    <FiCalendar />
                    Schedule interview
                  </button>
                  {selected.interviews?.map((i) => (
                    <div
                      key={i._id}
                      className="border border-white/10 rounded-xl p-3 text-sm"
                    >
                      <b>{i.round}</b>
                      <p className="text-slate-500">
                        {new Date(i.scheduledAt).toLocaleString()} · {i.mode}
                      </p>
                    </div>
                  ))}
                </form>
              )}
              {tab === "email" && (
                <form
                  className="space-y-3"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await sendApplicationEmail(selected._id, form);
                    await open(selected._id);
                    alert("Email sent");
                  }}
                >
                  <p className="text-sm text-slate-400">
                    Send only necessary lifecycle communication to preserve your
                    Brevo allowance.
                  </p>
                  <input
                    required
                    className={inputClass}
                    placeholder="Subject"
                    onChange={(e) =>
                      setForm({ ...form, subject: e.target.value })
                    }
                  />
                  <textarea
                    required
                    className={inputClass}
                    rows="8"
                    placeholder="Message"
                    onChange={(e) =>
                      setForm({ ...form, message: e.target.value })
                    }
                  />
                  <button className="btn-primary">
                    <FiMail />
                    Send email
                  </button>
                  {selected.emailHistory?.map((m, i) => (
                    <p key={i} className="text-xs text-slate-500">
                      {new Date(m.sentAt).toLocaleString()} · {m.subject} ·{" "}
                      {m.success ? "sent" : "failed"}
                    </p>
                  ))}
                </form>
              )}
              {tab === "hire" && (
                <form
                  className="space-y-3"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setActionState({ busy: true, error: "", message: "" });
                    try {
                      const response = selected.employee
                        ? await updateEmployeeApplicationFields(selected._id, form.applicationFieldKeys || [])
                        : await hireApplication(selected._id, form);
                      const message = response.message || (selected.employee ? "Employee fields updated." : "Employee record created.");
                      await open(selected._id);
                      setTab("hire");
                      setActionState({ busy: false, error: "", message });
                      load();
                    } catch (error) {
                      setActionState({ busy: false, error: error.message, message: "" });
                    }
                  }}
                >
                  <p className="text-sm text-slate-400">
                    {selected.employee ? `Employee ${selected.employee.employeeId} already exists. Select fields and update the linked employee without creating a duplicate.` : "Transfer only useful details into a separate employee record."}
                  </p>
                  {!!selected.answers?.length && <fieldset className="rounded-xl border border-white/10 p-4"><legend className="px-2 text-sm font-medium">Copy application fields</legend><p className="text-xs text-slate-500 mb-3">Select only information needed in the employee profile. The original application remains unchanged.</p><div className="grid sm:grid-cols-2 gap-2">{selected.answers.map((answer) => <label key={answer.key} className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={(form.applicationFieldKeys || []).includes(answer.key)} onChange={(e) => setForm((current) => ({ ...current, applicationFieldKeys: e.target.checked ? [...(current.applicationFieldKeys || []), answer.key] : (current.applicationFieldKeys || []).filter((key) => key !== answer.key) }))}/><span>{answer.label}</span></label>)}</div></fieldset>}
                  {!selected.employee && <input
                    required
                    className={inputClass}
                    placeholder="Job title"
                    defaultValue={selected.job?.title}
                    onChange={(e) =>
                      setForm({ ...form, jobTitle: e.target.value })
                    }
                  />}
                  {!selected.employee && <input
                    required
                    className={inputClass}
                    placeholder="Department"
                    defaultValue={selected.job?.department}
                    onChange={(e) =>
                      setForm({ ...form, department: e.target.value })
                    }
                  />}
                  {!selected.employee && <input
                    required
                    type="date"
                    className={inputClass}
                    onChange={(e) =>
                      setForm({ ...form, joiningDate: e.target.value })
                    }
                  />}
                  {!selected.employee && <input
                    className={inputClass}
                    placeholder="Manager"
                    onChange={(e) =>
                      setForm({ ...form, manager: e.target.value })
                    }
                  />}
                  <div aria-live="polite">
                    {actionState.error && <p className="rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-300">{actionState.error}</p>}
                    {actionState.message && <p className="rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-3 text-sm text-emerald-300">{actionState.message}</p>}
                  </div>
                  <button
                    disabled={actionState.busy}
                    className="btn-primary disabled:opacity-60"
                  >
                    <FiUserCheck />
                    {actionState.busy ? "Saving…" : selected.employee ? "Update employee fields" : "Create employee record"}
                  </button>
                </form>
              )}
            </div>
          )
        )}
      </AdminModal>
    </div>
  );
}
