import { Link } from 'react-router-dom';
import { FiGithub, FiLinkedin, FiInstagram, FiMail, FiPhone } from 'react-icons/fi';
import Logo from '@/components/ui/Logo';
import { useFetchData } from '@/hooks/useFetchData';
import { getSiteSettings } from '@/services/contentService';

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

const serviceLinks = [
  { label: 'Web Development', href: '/services' },
  { label: 'Systems & Integrations', href: '/services' },
  { label: 'Product Development', href: '/services' },
  { label: 'UI/UX Design', href: '/services' },
];

const resourceLinks = [
  { label: 'FAQ', href: '/', scrollTo: 'faq' },
  { label: 'Request a Quote', href: '/quote' },
  { label: 'Contact', href: '/contact' },
  { label: 'Client Portal', href: '/client-portal' },
];

export default function Footer() {
  const year = new Date().getFullYear();
  const { data: settings } = useFetchData(getSiteSettings, { teamSectionEnabled: true });
  const companyLinks = quickLinks.filter((l) => l.scrollTo !== 'team' || settings.teamSectionEnabled !== false);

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
              { icon: FiGithub, href: 'https://github.com', label: 'GitHub' },
              { icon: FiLinkedin, href: 'https://linkedin.com', label: 'LinkedIn' },
              { icon: FiInstagram, href: 'https://instagram.com', label: 'Instagram' },
              { icon: FiMail, href: 'mailto:hello@wellvell.com', label: 'Email' },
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
          <a href="tel:+910000000000" className="flex items-center gap-1.5 hover:text-slate-300 transition-colors">
            <FiPhone size={13} /> +91 00000 00000
          </a>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }) {
  return (
    <div>
      <h4 className="font-display text-sm font-semibold text-slate-200 mb-4">{title}</h4>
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
