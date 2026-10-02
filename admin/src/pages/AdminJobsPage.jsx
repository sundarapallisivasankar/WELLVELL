import { useEffect, useState } from "react";
import { FiArrowLeft, FiEdit2, FiPlus, FiTrash2, FiX } from "react-icons/fi";
import { Link } from "react-router-dom";
import AdminModal from "@/components/admin/AdminModal";
import { inputClass } from "@/components/ui/FormField";
import {
  createHiringJob,
  deleteHiringJob,
  getHiringJobs,
  updateHiringJob,
} from "@/services/adminService";

const BUILTINS = [
  ["phone", "Phone", "e.g. +91 98765 43210"],
  ["location", "Current location", "e.g. Hyderabad, Telangana"],
  [
    "organization",
    "College / current company",
    "e.g. ABC Institute of Technology",
  ],
  ["qualification", "Qualification", "e.g. B.Tech Computer Science"],
  ["graduationYear", "Graduation year", "e.g. 2027"],
  ["experience", "Experience", "e.g. Fresher or 2 years"],
  ["currentRole", "Current role", "e.g. Student / Frontend Developer"],
  ["skills", "Skills", "e.g. Communication, React, Community building"],
  ["linkedinUrl", "LinkedIn URL", "https://www.linkedin.com/in/username"],
  ["githubUrl", "GitHub URL", "https://github.com/username"],
  ["portfolioUrl", "Portfolio URL", "https://yourportfolio.com"],
  ["availability", "Availability", "e.g. 10 hours per week"],
  ["compensation", "Expected salary / stipend", "e.g. ₹15,000 per month"],
];
const blank = () => ({
  title: "",
  slug: "",
  department: "",
  location: "",
  workplaceType: "remote",
  employmentType: "campus-ambassador",
  experienceLevel: "",
  summary: "",
  description: "",
  responsibilities: [],
  requiredSkills: [],
  preferredSkills: [],
  qualifications: [],
  benefits: [],
  compensation: "",
  hiringProcess: [],
  applicationDeadline: "",
  status: "draft",
  builtInFields: BUILTINS.map(([key, label, placeholder], order) => ({
    key,
    label,
    placeholder,
    enabled: false,
    required: false,
    order,
  })),
  customFields: [],
});
const tags = (v) => (Array.isArray(v) ? v.join("\n") : v);
export default function AdminJobsPage() {
  const [jobs, setJobs] = useState([]),
    [open, setOpen] = useState(false),
    [form, setForm] = useState(blank()),
    [editing, setEditing] = useState(null),
    [saving, setSaving] = useState(false),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const load = (force = false) => {
    setLoading(true);
    return getHiringJobs({ force })
      .then((r) => setJobs(r.data ?? r ?? []))
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    load().catch(() => setJobs([]));
  }, []);
  const edit = (j) => {
    setEditing(j._id);
    setForm({
      ...blank(),
      ...j,
      applicationDeadline: j.applicationDeadline?.slice(0, 10) || "",
      builtInFields: BUILTINS.map(([key, label, placeholder], order) => ({
        key,
        label,
        placeholder,
        enabled: false,
        required: false,
        order,
        ...(j.builtInFields?.find((f) => f.key === key) || {}),
      })),
    });
    setOpen(true);
  };
  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...form,
        ...Object.fromEntries(
          [
            "responsibilities",
            "requiredSkills",
            "preferredSkills",
            "qualifications",
            "benefits",
            "hiringProcess",
          ].map((k) => [
            k,
            String(form[k] || "")
              .split("\n")
              .map((x) => x.trim())
              .filter(Boolean),
          ]),
        ),
      };
      if (editing) await updateHiringJob(editing, payload);
      else await createHiringJob(payload);
      setOpen(false);
      await load(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };
  const addCustom = () =>
    setForm({
      ...form,
      customFields: [
        ...form.customFields,
        {
          key: "",
          label: "",
          helpText: "",
          placeholder: "",
          type: "short-text",
          required: false,
          options: [],
          order: form.customFields.length,
        },
      ],
    });
  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <Link
            to="/hiring"
            className="text-xs text-slate-500 flex gap-1 items-center"
          >
            <FiArrowLeft />
            Hiring
          </Link>
          <h1 className="text-2xl font-semibold mt-2">Jobs</h1>
        </div>
        <button
          className="btn-primary !py-2.5"
          onClick={() => {
            setEditing(null);
            setForm(blank());
            setOpen(true);
          }}
        >
          <FiPlus />
          New job
        </button>
      </div>
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="p-5 space-y-3">
            {[1, 2, 3].map((x) => (
              <div
                key={x}
                className="h-14 rounded-xl bg-white/[.04] animate-pulse"
              />
            ))}
          </div>
        ) : jobs.length ? (
          jobs.map((j) => (
            <div
              key={j._id}
              className="flex flex-wrap items-center gap-4 p-4 border-b border-white/5"
            >
              <div className="flex-1 min-w-48">
                <p className="font-medium">{j.title}</p>
                <p className="text-xs text-slate-500 mt-1">
                  {j.department} · {j.location}
                </p>
              </div>
              <span className="text-[10px] uppercase font-mono border border-white/10 rounded-full px-2 py-1">
                {j.status}
              </span>
              <button
                onClick={() => edit(j)}
                className="text-slate-400 hover:text-trace-300"
              >
                <FiEdit2 />
              </button>
              <button
                onClick={async () => {
                  if (
                    confirm(
                      "Delete this job? Only jobs without applications can be deleted.",
                    )
                  ) {
                    await deleteHiringJob(j._id);
                    load();
                  }
                }}
                className="text-slate-400 hover:text-red-400"
              >
                <FiTrash2 />
              </button>
            </div>
          ))
        ) : (
          <p className="p-10 text-center text-slate-500">
            Create your first job to begin hiring.
          </p>
        )}
      </div>
      <AdminModal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "Edit job" : "Create job"}
        wide
      >
        <form onSubmit={save} className="space-y-6">
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              ["title", "Job title"],
              ["slug", "URL slug"],
              ["department", "Department"],
              ["location", "Location"],
              ["experienceLevel", "Experience label"],
              ["compensation", "Compensation"],
            ].map(([k, l]) => (
              <label key={k} className="space-y-1.5">
                <span className="text-sm">{l}</span>
                <input
                  className={inputClass}
                  required={["title", "department", "location"].includes(k)}
                  value={form[k]}
                  onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                />
              </label>
            ))}
            <label className="space-y-1.5">
              <span className="text-sm">Workplace</span>
              <select
                className={inputClass}
                value={form.workplaceType}
                onChange={(e) =>
                  setForm({ ...form, workplaceType: e.target.value })
                }
              >
                {["remote", "hybrid", "onsite"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5">
              <span className="text-sm">Employment</span>
              <select
                className={inputClass}
                value={form.employmentType}
                onChange={(e) =>
                  setForm({ ...form, employmentType: e.target.value })
                }
              >
                {[
                  "campus-ambassador",
                  "internship",
                  "full-time",
                  "part-time",
                  "contract",
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5">
              <span className="text-sm">Deadline</span>
              <input
                type="date"
                className={inputClass}
                value={form.applicationDeadline}
                onChange={(e) =>
                  setForm({ ...form, applicationDeadline: e.target.value })
                }
              />
            </label>
            <label className="space-y-1.5">
              <span className="text-sm">Status</span>
              <select
                className={inputClass}
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {["draft", "published", "paused", "closed", "archived"].map(
                  (x) => (
                    <option key={x}>{x}</option>
                  ),
                )}
              </select>
            </label>
          </div>
          {[
            ["summary", "Short summary", 3],
            ["description", "Full description", 7],
          ].map(([k, l, rows]) => (
            <label key={k} className="block space-y-1.5">
              <span className="text-sm">{l}</span>
              <textarea
                required
                className={inputClass}
                rows={rows}
                value={form[k]}
                onChange={(e) => setForm({ ...form, [k]: e.target.value })}
              />
            </label>
          ))}
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              ["responsibilities", "Responsibilities"],
              ["requiredSkills", "Required skills"],
              ["preferredSkills", "Preferred skills"],
              ["qualifications", "Qualifications"],
              ["benefits", "Benefits"],
              ["hiringProcess", "Hiring process"],
            ].map(([k, l]) => (
              <label key={k} className="space-y-1.5">
                <span className="text-sm">
                  {l} <small className="text-slate-500">(one per line)</small>
                </span>
                <textarea
                  className={inputClass}
                  rows={4}
                  value={tags(form[k])}
                  onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                />
              </label>
            ))}
          </div>
          <section>
            <div className="mb-3">
              <h3 className="font-semibold">Native application fields</h3>
              <p className="text-xs text-slate-500 mt-1">
                Name and email are always required. Enable only what this role
                needs.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              {form.builtInFields.map((f, i) => (
                <div
                  key={f.key}
                  className="rounded-xl border border-white/10 p-3 grid grid-cols-[auto_1fr_auto] items-center gap-3"
                >
                  <input
                    type="checkbox"
                    checked={f.enabled}
                    onChange={(e) => {
                      const x = [...form.builtInFields];
                      x[i] = {
                        ...f,
                        enabled: e.target.checked,
                        required: e.target.checked && f.required,
                      };
                      setForm({ ...form, builtInFields: x });
                    }}
                  />
                  <span className="text-sm flex-1">{f.label}</span>
                  <label className="text-xs text-slate-500 flex gap-1">
                    <input
                      type="checkbox"
                      disabled={!f.enabled}
                      checked={f.required}
                      onChange={(e) => {
                        const x = [...form.builtInFields];
                        x[i] = { ...f, required: e.target.checked };
                        setForm({ ...form, builtInFields: x });
                      }}
                    />
                    Required
                  </label>
                  <input
                    className={`${inputClass} col-span-3`}
                    placeholder="Candidate placeholder/example"
                    value={f.placeholder || ""}
                    onChange={(e) => {
                      const x = [...form.builtInFields];
                      x[i] = { ...f, placeholder: e.target.value };
                      setForm({ ...form, builtInFields: x });
                    }}
                  />
                </div>
              ))}
            </div>
          </section>
          <section>
            <div className="flex justify-between mb-3">
              <div>
                <h3 className="font-semibold">Custom questions</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Add role-specific questions and validations.
                </p>
              </div>
              <button
                type="button"
                className="btn-secondary !py-2 !px-3"
                onClick={addCustom}
              >
                <FiPlus />
                Add
              </button>
            </div>
            <div className="space-y-3">
              {form.customFields.map((f, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-white/10 p-3 grid sm:grid-cols-[1fr_160px_auto] gap-2"
                >
                  <input
                    className={inputClass}
                    placeholder="Question label"
                    value={f.label}
                    onChange={(e) => {
                      const x = [...form.customFields];
                      x[i] = {
                        ...f,
                        label: e.target.value,
                        key: e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, "-"),
                      };
                      setForm({ ...form, customFields: x });
                    }}
                  />
                  <select
                    className={inputClass}
                    value={f.type}
                    onChange={(e) => {
                      const x = [...form.customFields];
                      x[i] = { ...f, type: e.target.value };
                      setForm({ ...form, customFields: x });
                    }}
                  >
                    {[
                      "short-text",
                      "long-text",
                      "yes-no",
                      "single-choice",
                      "multiple-choice",
                      "date",
                      "number",
                      "url",
                    ].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        customFields: form.customFields.filter(
                          (_, n) => n !== i,
                        ),
                      })
                    }
                  >
                    <FiX />
                  </button>
                  <input
                    className={`${inputClass} sm:col-span-2`}
                    placeholder="Candidate placeholder/example"
                    value={f.placeholder || ""}
                    onChange={(e) => {
                      const x = [...form.customFields];
                      x[i] = { ...f, placeholder: e.target.value };
                      setForm({ ...form, customFields: x });
                    }}
                  />
                  {["single-choice", "multiple-choice"].includes(f.type) && (
                    <input
                      className={`${inputClass} sm:col-span-2`}
                      placeholder="Options separated by commas"
                      value={(f.options || []).join(", ")}
                      onChange={(e) => {
                        const x = [...form.customFields];
                        x[i] = {
                          ...f,
                          options: e.target.value
                            .split(",")
                            .map((v) => v.trim())
                            .filter(Boolean),
                        };
                        setForm({ ...form, customFields: x });
                      }}
                    />
                  )}
                  <label className="text-xs text-slate-500 flex gap-2 items-center">
                    <input
                      type="checkbox"
                      checked={f.required}
                      onChange={(e) => {
                        const x = [...form.customFields];
                        x[i] = { ...f, required: e.target.checked };
                        setForm({ ...form, customFields: x });
                      }}
                    />
                    Required
                  </label>
                </div>
              ))}
            </div>
          </section>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button disabled={saving} className="btn-primary w-full">
            {saving ? "Saving…" : "Save job"}
          </button>
        </form>
      </AdminModal>
    </div>
  );
}
