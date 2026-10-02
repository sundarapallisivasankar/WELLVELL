import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowUpRight, FiBriefcase, FiMapPin } from 'react-icons/fi';
import Seo from '@/components/seo/Seo';
import SectionHeading from '@/components/ui/SectionHeading';
import { getJobs } from '@/services/contentService';

export default function CareersPage() {
  const [jobs, setJobs] = useState([]); const [loading, setLoading] = useState(true); const [department, setDepartment] = useState('');
  useEffect(() => { getJobs().then((r) => setJobs(r.data ?? r ?? [])).catch(() => setJobs([])).finally(() => setLoading(false)); }, []);
  const departments = [...new Set(jobs.map((j) => j.department))];
  const visible = useMemo(() => jobs.filter((j) => !department || j.department === department), [jobs, department]);
  return <div className="pt-28 pb-24">
    <Seo title="Careers" description="Build meaningful digital products with Wellvell. Explore current jobs, internships and campus ambassador opportunities." path="/careers" />
    <section className="section-pad py-14 lg:py-20"><div className="max-w-7xl mx-auto grid lg:grid-cols-[.9fr_1.1fr] gap-12 items-center"><div><span className="eyebrow">Careers at Wellvell</span><h1 className="font-display text-4xl sm:text-6xl font-semibold mt-5 text-slate-50 leading-[1.02]">Do work that moves <span className="gradient-text">ideas forward.</span></h1><p className="text-slate-400 text-lg leading-relaxed mt-6 max-w-2xl">Help build useful systems for ambitious businesses. We value curiosity, ownership and clear communication.</p></div><div className="hero-visual-frame !aspect-[16/10]"><img src="/images/wellvell-systems-hero.webp" alt="Connected digital architecture representing collaboration at Wellvell" width="1935" height="812" className="h-full w-full object-cover object-right" /></div></div></section>
    <section className="section-pad section-alt py-20"><SectionHeading eyebrow="Open roles" title="Find your place at Wellvell" align="left" />
      {departments.length > 1 && <div className="flex gap-2 flex-wrap mt-8"><button className={!department ? 'filter-pill-active' : 'filter-pill'} onClick={() => setDepartment('')}>All</button>{departments.map((d) => <button key={d} className={department === d ? 'filter-pill-active' : 'filter-pill'} onClick={() => setDepartment(d)}>{d}</button>)}</div>}
      <div className="grid md:grid-cols-2 content-start gap-5 mt-8 min-h-[380px]">{loading ? <div className="md:col-span-2 h-[380px] grid place-items-center"><div className="h-8 w-8 rounded-full border-2 border-white/10 border-t-trace-400 animate-spin" aria-label="Loading jobs" /></div> : visible.length ? visible.map((job) => <Link key={job._id} to={`/careers/${job.slug}`} className="spot-card p-6 group"><div className="flex justify-between gap-4"><div><span className="eyebrow">{job.department}</span><h2 className="text-xl font-semibold text-slate-100 mt-3 group-hover:text-trace-300 transition-colors">{job.title}</h2></div><FiArrowUpRight className="text-trace-400" size={20}/></div><p className="text-sm text-slate-400 mt-4 line-clamp-2">{job.summary}</p><div className="flex flex-wrap gap-4 mt-5 text-xs text-slate-500"><span className="flex items-center gap-1.5"><FiMapPin />{job.location} · {job.workplaceType}</span><span className="flex items-center gap-1.5"><FiBriefcase />{job.employmentType.replaceAll('-', ' ')}</span></div></Link>) : <div className="glass-card md:col-span-2 p-12 text-center"><h2 className="text-xl font-semibold">No open roles right now</h2><p className="text-slate-400 mt-2">Please check back soon for new opportunities.</p></div>}</div>
    </section>
  </div>;
}
