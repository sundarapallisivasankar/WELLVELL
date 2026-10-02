import { Link } from 'react-router-dom';
import { FiLinkedin, FiInstagram, FiMail, FiPhone } from 'react-icons/fi';
import { FaXTwitter } from 'react-icons/fa6';
import Logo from '@/components/ui/Logo';
import { useFetchData } from '@/hooks/useFetchData';
import { getSiteSettings, getServices } from '@/services/contentService';
import { fallbackServices } from '@/data/fallbackData';
import { CONTACT_EMAIL, SOCIAL_LINKS } from '@/utils/socialLinks';

// `scrollTo` (instead of a URL hash) is passed as router state so Home
// knows which section to scroll to once it mounts, without the address
// bar ever showing a "#section" fragment - see App.jsx's
// ScrollAndHashManager, which reads location.state.scrollTo.
const quickLinks = [
  { label: 'About', href: '/', scrollTo: 'about' },
  { label: 'Projects', href: '/projects' },
  { label: 'Process', href: '/', scrollTo: 'process' },
  { label: 'Team', href: '/', scrollTo: 'team' },
];

const resourceLinks = [
  { label: 'FAQ', href: '/', scrollTo: 'faq' },
  { label: 'Request a Quote', href: '/quote' },
  { label: 'Contact', href: '/contact' },
  { label: 'Client Portal', href: '/client-portal' },
  { label: 'Careers', href: '/careers' },
];

export default function Footer() {
  const year = new Date().getFullYear();
  const { data: settings } = useFetchData(getSiteSettings, { teamSectionEnabled: true });
  const companyLinks = quickLinks.filter((l) => l.scrollTo !== 'team' || settings.teamSectionEnabled !== false);

  const { data: services } = useFetchData(getServices, fallbackServices);
  const serviceLinks = services
    .slice()
    .sort((a, b) => (b.isFeatured === a.isFeatured ? 0 : b.isFeatured ? 1 : -1) || (a.order ?? 0) - (b.order ?? 0))
    .slice(0, 4)
    .map((s) => ({ label: s.title, href: `/services/${s.slug}` }));

  return (
    <footer className="footer-surface">
      <div className="section-pad py-16 grid grid-cols-2 md:grid-cols-5 gap-10">
        <div className="col-span-2">
          <Logo />
          <p className="mt-4 text-sm text-slate-400 max-w-xs leading-relaxed">
            We build the systems, software, and digital infrastructure that let growing
            businesses move faster — seamless systems, infinite growth.
          </p>
          <div className="flex items-center gap-3 mt-5">
            {[
              { icon: FaXTwitter, href: SOCIAL_LINKS.twitter, label: 'Twitter' },
              { icon: FiLinkedin, href: SOCIAL_LINKS.linkedin, label: 'LinkedIn' },
              { icon: FiInstagram, href: SOCIAL_LINKS.instagram, label: 'Instagram' },
              { icon: FiMail, href: `mailto:${CONTACT_EMAIL}`, label: 'Email' },
            ].map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="h-9 w-9 flex items-center justify-center rounded-full border border-white/10 text-slate-400 hover:text-trace-300 hover:border-trace-400/40 transition-colors"
              >
                <Icon size={15} />
              </a>
            ))}
          </div>
        </div>

        <FooterColumn title="Company" links={companyLinks} />
        <FooterColumn title="Services" links={serviceLinks} />
        <FooterColumn title="Resources" links={resourceLinks} />
      </div>

      <div className="trace-divider" />

      <div className="section-pad py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <p>&copy; {year} Wellvell. All rights reserved.</p>
        <div className="flex items-center gap-5">
          <Link to="/privacy" className="hover:text-slate-300 transition-colors">Privacy Policy</Link>
          <Link to="/terms" className="hover:text-slate-300 transition-colors">Terms of Service</Link>
          <a href="tel:+916304114648" className="flex items-center gap-1.5 hover:text-slate-300 transition-colors">
            <FiPhone size={13} /> +91 6304114648
          </a>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }) {
  return (
    <div>
      <h2 className="font-display text-sm font-semibold text-slate-200 mb-4">{title}</h2>
      <ul className="flex flex-col gap-2.5">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              to={link.href}
              state={link.scrollTo ? { scrollTo: link.scrollTo } : undefined}
              className="text-sm text-slate-400 hover:text-trace-300 transition-colors"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
