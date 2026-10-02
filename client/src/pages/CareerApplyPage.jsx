import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FiArrowLeft, FiCheck, FiSend } from "react-icons/fi";
import Seo from "@/components/seo/Seo";
import ApplicationCaptcha from "@/components/ui/ApplicationCaptcha";
import { getJob, submitJobApplication } from "@/services/contentService";

function Field({ field, value, onChange }) {
  const common = {
    id: field.key,
    required: field.required,
    placeholder: field.placeholder || "",
    className: "input-field",
    value: value ?? "",
    onChange: (e) => onChange(field.key, e.target.value),
  };
  if (field.type === "long-text") return <textarea {...common} rows={5} />;
  if (field.type === "yes-no")
    return (
      <select {...common}>
        <option value="">Select an option</option>
        <option value="yes">Yes</option>
        <option value="no">No</option>
      </select>
    );
  if (field.type === "single-choice")
    return (
      <select {...common}>
        <option value="">Select an option</option>
        {field.options.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    );
  if (field.type === "multiple-choice")
    return (
      <div className="grid sm:grid-cols-2 gap-2">
        {field.options.map((x) => (
          <label
            key={x}
            className="flex items-center gap-2 rounded-xl border border-white/10 p-3 text-sm text-slate-300"
          >
            <input
              type="checkbox"
              checked={Array.isArray(value) && value.includes(x)}
              onChange={(e) =>
                onChange(
                  field.key,
                  e.target.checked
                    ? [...(value || []), x]
                    : (value || []).filter((v) => v !== x),
                )
              }
            />
            {x}
          </label>
        ))}
      </div>
    );
  const urlPattern =
    field.key === "linkedinUrl"
      ? "https://(www.)?linkedin.com/.*"
      : field.key === "githubUrl"
        ? "https://github.com/.*"
        : undefined;
  return (
    <input
      {...common}
      type={
        field.type === "number"
          ? "number"
          : field.type === "date"
            ? "date"
            : field.type === "url"
              ? "url"
              : "text"
      }
      pattern={urlPattern}
      title={
        field.key === "linkedinUrl"
          ? "Enter a complete https://linkedin.com profile URL"
          : field.key === "githubUrl"
            ? "Enter a complete https://github.com profile URL"
            : undefined
      }
      min={field.min}
      max={field.max}
    />
  );
}

export default function CareerApplyPage() {
  const { slug } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [values, setValues] = useState({
    name: "",
    email: "",
    answers: {},
    consent: false,
    website: "",
  });
  const [captcha, setCaptcha] = useState({ token: "", answer: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => {
    getJob(slug)
      .then((r) => setJob(r.data ?? r))
      .catch(() => setJob(null))
      .finally(() => setLoading(false));
  }, [slug]);
  const onCaptchaChange = useCallback((value) => setCaptcha(value), []);
  const fields = useMemo(
    () =>
      job
        ? [
            ...job.builtInFields
              .filter((f) => f.enabled)
              .map((f) => ({
                ...f,
                type: f.key.includes("Url") ? "url" : "short-text",
              })),
            ...job.customFields,
          ].sort((a, b) => a.order - b.order)
        : [],
    [job],
  );
  const answer = (key, value) =>
    setValues((v) => ({ ...v, answers: { ...v.answers, [key]: value } }));
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await submitJobApplication(slug, {
        ...values,
        captchaToken: captcha.token,
        captchaAnswer: captcha.answer,
      });
      setDone(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err.message || "Unable to submit your application.");
    } finally {
      setSubmitting(false);
    }
  };
  if (loading)
    return (
      <div className="min-h-[70vh] grid place-items-center">
        <div className="h-8 w-8 border-2 border-white/10 border-t-trace-400 rounded-full animate-spin" />
      </div>
    );
  if (!job)
    return (
      <div className="pt-40 pb-32 text-center">
        <h1 className="text-3xl font-semibold">Application unavailable</h1>
        <Link to="/careers" className="btn-primary mt-6">
          View careers
        </Link>
      </div>
    );
  if (done)
    return (
      <div className="pt-40 pb-32 section-pad">
        <Seo title="Application received" noindex />
        <div className="glass-card max-w-xl mx-auto p-10 text-center">
          <div className="h-14 w-14 rounded-full bg-signal-500/15 text-signal-400 grid place-items-center mx-auto">
            <FiCheck size={28} />
          </div>
          <h1 className="text-3xl font-semibold mt-6">Application received</h1>
          <p className="text-slate-400 mt-3">
            Thank you for applying for {job.title}. Our HR team will contact you
            if your profile moves forward.
          </p>
          <Link to="/careers" className="btn-secondary mt-7">
            Back to careers
          </Link>
        </div>
      </div>
    );
  return (
    <div className="pt-28 pb-24 section-pad">
      <Seo
        title={`Apply for ${job.title}`}
        description={`Apply for ${job.title} at Wellvell.`}
        path={`/careers/${job.slug}/apply`}
        noindex
      />
      <div className="max-w-3xl mx-auto">
        <Link
          to={`/careers/${job.slug}`}
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-trace-300"
        >
          <FiArrowLeft />
          Back to job details
        </Link>
        <div className="mt-8 mb-10">
          <span className="eyebrow">Application</span>
          <h1 className="text-3xl sm:text-5xl font-semibold mt-4">
            Apply for {job.title}
          </h1>
          <p className="text-slate-400 mt-4">
            Fields marked <span className="text-signal-400">*</span> are
            required. Please answer clearly and accurately.
          </p>
        </div>
        <form onSubmit={submit} className="glass-card p-6 sm:p-9 space-y-7">
          <div className="grid sm:grid-cols-2 gap-5">
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium">
                Full name <b className="text-signal-400">*</b>
              </span>
              <input
                className="input-field"
                required
                maxLength={120}
              autoComplete="name"
              placeholder="e.g. Arjun Kumar"
                value={values.name}
                onChange={(e) => setValues({ ...values, name: e.target.value })}
              />
            </label>
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium">
                Email address <b className="text-signal-400">*</b>
              </span>
              <input
                className="input-field"
                type="email"
                required
                maxLength={254}
              autoComplete="email"
              placeholder="you@example.com"
                value={values.email}
                onChange={(e) =>
                  setValues({ ...values, email: e.target.value })
                }
              />
            </label>
          </div>
          {fields.map((field) => (
            <label key={field.key} className="flex flex-col gap-2">
              <span className="text-sm font-medium">
                {field.label}{" "}
                {field.required && <b className="text-signal-400">*</b>}
              </span>
              {field.helpText && (
                <span className="text-xs text-slate-500">{field.helpText}</span>
              )}
              <Field
                field={field}
                value={values.answers[field.key]}
                onChange={answer}
              />
            </label>
          ))}
          <input
            className="hidden"
            tabIndex="-1"
            autoComplete="off"
            name="website"
            value={values.website}
            onChange={(e) => setValues({ ...values, website: e.target.value })}
          />
          <div className="border-t border-white/10 pt-6">
            <ApplicationCaptcha onChange={onCaptchaChange} />
            <label className="flex items-start gap-3 text-sm text-slate-400 mt-4">
              <input
                type="checkbox"
                className="mt-1 accent-[#12968f]"
                required
                checked={values.consent}
                onChange={(e) =>
                  setValues({ ...values, consent: e.target.checked })
                }
              />
              <span>
                By submitting this application, I confirm that the information
                provided is accurate and accept Wellvell’s{" "}
                <Link
                  className="text-trace-400 hover:underline"
                  to="/privacy"
                  target="_blank"
                >
                  Privacy Policy
                </Link>{" "}
                and{" "}
                <Link
                  className="text-trace-400 hover:underline"
                  to="/terms"
                  target="_blank"
                >
                  Terms &amp; Conditions
                </Link>
                .
              </span>
            </label>
          </div>
          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-300"
            >
              {error}
            </p>
          )}
          <button
            disabled={submitting || !captcha.token || captcha.answer === ""}
            className="btn-primary w-full disabled:opacity-50"
          >
            {submitting ? (
              "Submitting…"
            ) : (
              <>
                Submit application <FiSend />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
