import { motion } from 'framer-motion';
import { FiGithub, FiLinkedin, FiMail } from 'react-icons/fi';
import SectionHeading from '@/components/ui/SectionHeading';
import GlassCard from '@/components/ui/GlassCard';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { fadeUp, staggerContainer, viewportOnce } from '@/animations/variants';
import { useFetchData } from '@/hooks/useFetchData';
import { getTeamMembers } from '@/services/contentService';
import { fallbackTeam } from '@/data/fallbackData';

export default function Team() {
  const { data: team, loading } = useFetchData(getTeamMembers, fallbackTeam);

  return (
    <section id="team" className="section-pad py-24 lg:py-32 section-alt">
      <SectionHeading
        eyebrow="The Team"
        title="Who you'll be working with"
        description="A small, hands-on team — as we grow, this list grows with us."
      />

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-14 max-w-6xl mx-auto">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <motion.div
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-14 max-w-6xl mx-auto"
          variants={staggerContainer(0.08)}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
        >
          {team.map((member) => (
            <motion.div key={member._id} variants={fadeUp}>
              <GlassCard className="text-center h-full flex flex-col items-center">
                {member.photoUrl ? (
                  <img
                    src={member.photoUrl}
                    alt={member.name}
                    className="h-16 w-16 rounded-full object-cover mb-4"
                  />
                ) : (
                  <div className="h-16 w-16 rounded-full bg-signal-600 flex items-center justify-center font-display text-xl text-white font-semibold mb-4">
                    {member.name.split(' ').map((n) => n[0]).join('')}
                  </div>
                )}
                <h3 className="font-display text-base font-semibold text-slate-50">{member.name}</h3>
                <p className="text-xs text-trace-300 mt-1 mb-3">{member.role}</p>
                {member.skills?.length > 0 && (
                  <ul className="flex flex-wrap justify-center gap-1.5 mb-4">
                    {member.skills.slice(0, 3).map((s) => (
                      <li key={s} className="text-[10px] font-mono text-slate-500 bg-white/[0.04] border border-white/[0.06] rounded-full px-2 py-0.5">
                        {s}
                      </li>
                    ))}
                  </ul>
                )}
                <div className="flex items-center gap-3 mt-auto pt-2">
                  {member.socials?.github && (
                    <a href={member.socials.github} target="_blank" rel="noreferrer" aria-label={`${member.name} on GitHub`} className="text-slate-500 hover:text-trace-300 transition-colors">
                      <FiGithub size={15} />
                    </a>
                  )}
                  {member.socials?.linkedin && (
                    <a href={member.socials.linkedin} target="_blank" rel="noreferrer" aria-label={`${member.name} on LinkedIn`} className="text-slate-500 hover:text-trace-300 transition-colors">
                      <FiLinkedin size={15} />
                    </a>
                  )}
                  {member.socials?.email && (
                    <a href={`mailto:${member.socials.email}`} aria-label={`Email ${member.name}`} className="text-slate-500 hover:text-trace-300 transition-colors">
                      <FiMail size={15} />
                    </a>
                  )}
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </motion.div>
      )}
    </section>
  );
}
