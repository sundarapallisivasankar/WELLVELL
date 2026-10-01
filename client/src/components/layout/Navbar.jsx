import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useSpring, useTransform, useMotionValueEvent } from 'framer-motion';
import { FiMenu, FiX, FiSun, FiMoon, FiArrowUpRight } from 'react-icons/fi';
import Logo from '@/components/ui/Logo';
import { useTheme } from '@/context/ThemeContext';
import { useNavVisibilityProgress } from '@/context/NavVisibilityContext';
import { useFetchData } from '@/hooks/useFetchData';
import { getSiteSettings } from '@/services/contentService';

const ALL_NAV_LINKS = [
  { label: 'Home', id: 'top' },
  { label: 'About', id: 'about' },
  { label: 'Services', id: 'services' },
  { label: 'Projects', id: 'projects' },
  { label: 'Process', id: 'process' },
  { label: 'Testimonials', id: 'testimonials' },
  { label: 'Team', id: 'team' },
  { label: 'FAQ', id: 'faq' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState('top');
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const { data: settings } = useFetchData(getSiteSettings, { teamSectionEnabled: true });
  const NAV_LINKS = ALL_NAV_LINKS.filter((l) => l.id !== 'team' || settings.teamSectionEnabled !== false);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });

  const videoProgress = useNavVisibilityProgress();
  const navOpacity = useTransform(videoProgress, [0, 0.15, 0.85, 1], [1, 0, 0, 1]);
  const navY = useTransform(videoProgress, [0, 0.15, 0.85, 1], [0, -24, -24, 0]);
  const [navInert, setNavInert] = useState(false);
  useMotionValueEvent(videoProgress, 'change', (v) => {
    setNavInert(v > 0.15 && v < 0.85);
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Scrollspy: highlight whichever section is currently most in view
  // so the nav gives a sense of "you are here" while scrolling, not
  // just on click.
  useEffect(() => {
    if (location.pathname !== '/') return undefined;
    const sectionIds = ['top', ...NAV_LINKS.filter((l) => l.id !== 'top').map((l) => l.id)];
    const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
    if (!sections.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) {
          const topMost = visible.reduce((a, b) => (a.intersectionRatio > b.intersectionRatio ? a : b));
          setActiveId(topMost.target.id);
        }
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: [0, 0.25, 0.5, 0.75, 1] }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [location.pathname]);

  const goToSection = (id) => {
    if (location.pathname === '/') {
      if (id === 'top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      // Router state, not a URL hash - keeps the address bar clean
      // while still telling Home which section to scroll to once it
      // mounts (see App.jsx's ScrollAndHashManager).
      navigate('/', { state: { scrollTo: id } });
    }
  };

  return (
    <motion.header
      style={{ opacity: navOpacity, y: navY }}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled ? 'nav-surface py-3' : 'bg-transparent py-5'
      } ${navInert ? 'pointer-events-none' : ''}`}
    >
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-signal-500"
        style={{ scaleX: progress }}
      />
      <div className="section-pad flex items-center justify-between">
        <button onClick={() => goToSection('top')} aria-label="Wellvell home">
          <Logo />
        </button>

        <nav className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const isActive = location.pathname === '/' && activeId === link.id;
            return (
              <button
                key={link.id}
                onClick={() => goToSection(link.id)}
                className={`relative px-3.5 py-2 text-sm font-medium rounded-full transition-colors ${
                  isActive ? 'text-white' : 'text-slate-300 hover:text-white dark:text-slate-300 dark:hover:text-white hover:bg-white/5'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="absolute inset-0 rounded-full bg-signal-600"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <button
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="h-9 w-9 flex items-center justify-center rounded-full border border-white/10 text-slate-300 hover:text-trace-300 hover:border-trace-400/40 transition-colors"
          >
            {isDark ? <FiSun size={16} /> : <FiMoon size={16} />}
          </button>
          <Link to="/contact" className="text-sm text-slate-300 hover:text-white transition-colors px-2">
            Contact
          </Link>
          <Link to="/careers" className="text-sm text-slate-300 hover:text-white transition-colors px-2">
            Careers
          </Link>
          <Link to="/quote" className="btn-primary !py-2.5 !px-5 text-sm">
            Get Free Quote <FiArrowUpRight size={15} />
          </Link>
        </div>

        <button
          className="lg:hidden text-slate-100 dark:text-slate-100"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <FiX size={24} /> : <FiMenu size={24} />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden overflow-hidden nav-surface mt-4"
          >
            <div className="flex flex-col gap-1 px-6 py-4">
              {NAV_LINKS.map((link) => (
                <button
                  key={link.id}
                  onClick={() => goToSection(link.id)}
                  className="text-left py-2.5 text-slate-200 hover:text-trace-300 transition-colors"
                >
                  {link.label}
                </button>
              ))}
              <Link to="/contact" className="py-2.5 text-slate-200 hover:text-trace-300 transition-colors">
                Contact
              </Link>
              <Link to="/careers" className="py-2.5 text-slate-200 hover:text-trace-300 transition-colors">Careers</Link>
              <Link to="/quote" className="btn-primary justify-center mt-3">
                Get Free Quote <FiArrowUpRight size={15} />
              </Link>
              <button
                onClick={toggleTheme}
                className="flex items-center gap-2 mt-3 text-sm text-slate-400"
              >
                {isDark ? <FiSun size={16} /> : <FiMoon size={16} />}
                Switch to {isDark ? 'light' : 'dark'} mode
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
