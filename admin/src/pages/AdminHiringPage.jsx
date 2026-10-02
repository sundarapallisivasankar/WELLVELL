import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiArrowRight,
  FiBriefcase,
  FiCalendar,
  FiFileText,
  FiUsers,
} from "react-icons/fi";
import { getHiringDashboard } from "@/services/adminService";

export default function AdminHiringPage() {
  const [data, setData] = useState(null),
    [error, setError] = useState("");
  useEffect(() => {
    getHiringDashboard()
      .then((r) => setData(r.data ?? r))
      .catch((err) => setError(err.message));
  }, []);
  const cards = [
    ["Active jobs", data?.activeJobs, FiBriefcase],
    ["Applications", data?.applications, FiFileText],
    ["Upcoming interviews", data?.upcomingInterviews, FiCalendar],
    ["Employees", data?.employees, FiUsers],
  ];
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-7">
        <div>
          <span className="eyebrow">Recruitment</span>
          <h1 className="text-3xl font-semibold mt-2">Hiring workspace</h1>
          <p className="text-sm text-slate-400 mt-2">
            Manage each candidate from application to onboarding.
          </p>
        </div>
        <Link
          to="/hiring/jobs"
          className="btn-primary self-start !w-auto !px-4 !py-2.5 whitespace-nowrap"
        >
          Manage jobs <FiArrowRight />
        </Link>
      </div>
      {error && (
        <p className="rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-300 mb-5">
          {error}
        </p>
      )}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map(([label, value, Icon]) => (
          <div key={label} className="glass-card p-5">
            <Icon className="text-trace-400" />
            <p
              className={`text-3xl font-semibold mt-4 ${data ? "" : "h-9 w-16 rounded bg-white/[.05] animate-pulse"}`}
            >
              {data ? value : " "}
            </p>
            <p className="text-sm text-slate-500 mt-1">{label}</p>
          </div>
        ))}
      </div>
      <div className="grid md:grid-cols-3 gap-4 mt-7">
        {[
          [
            "Jobs",
            "Create, configure, publish, pause and reopen roles.",
            "/hiring/jobs",
          ],
          [
            "Applications",
            "Review candidates, schedule interviews and communicate.",
            "/hiring/applications",
          ],
          [
            "Employees",
            "Manage performance, projects, documents and onboarding.",
            "/hiring/employees",
          ],
          [
            "Certificates",
            "Onboard ambassadors, create branded PDFs and send them by email.",
            "/hiring/certificates",
          ],
        ].map(([title, desc, to]) => (
          <Link key={title} to={to} className="spot-card p-6 group">
            <h2 className="text-lg font-semibold group-hover:text-trace-300">
              {title}
            </h2>
            <p className="text-sm text-slate-400 mt-2">{desc}</p>
            <span className="inline-flex gap-2 items-center text-sm text-trace-400 mt-5">
              Open <FiArrowRight />
            </span>
          </Link>
        ))}
      </div>
      {data?.stages && (
        <div className="glass-card p-6 mt-7">
          <h2 className="font-semibold">Pipeline snapshot</h2>
          <div className="flex flex-wrap gap-3 mt-4">
            {Object.entries(data.stages).map(([stage, count]) => (
              <div
                key={stage}
                className="rounded-xl border border-white/10 px-4 py-3"
              >
                <p className="text-xl font-semibold">{count}</p>
                <p className="text-xs text-slate-500 capitalize">
                  {stage.replaceAll("-", " ")}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
