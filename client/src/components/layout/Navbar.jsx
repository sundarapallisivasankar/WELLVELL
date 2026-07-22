import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMenu, FiX, FiSun, FiMoon, FiArrowUpRight } from 'react-icons/fi';
import Logo from '@/components/ui/Logo';
import { useTheme } from '@/context/ThemeContext';

const NAV_LINKS = [
  { label: 'Home', id: 'top' },
  { label: 'About', id: 'about' },
  { label: 'Services', id: 'services' },
  { label: 'Projects', id: 'projects' },
  { label: 'Process', id: 'process' },
  { label: 'Team', id: 'team' },
  { label: 'Testimonials', id: 'testimonials' },
  { label: 'Pricing', id: 'pricing' },
  { label: 'FAQ', id: 'faq' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const goToSection = (id) => {
    if (location.pathname === '/') {
      if (id === 'top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      navigate(`/#${id}`);
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled ? 'nav-surface py-3' : 'bg-transparent py-5'
      }`}
    >
      <div className="section-pad flex items-center justify-between">
        <button onClick={() => goToSection('top')} aria-label="Go to homepage">
          <Logo />
        </button>

        <nav className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <button
              key={link.id}
              onClick={() => goToSection(link.id)}
              className="px-3.5 py-2 text-sm text-slate-300 hover:text-white dark:text-slate-300 dark:hover:text-white transition-colors rounded-full hover:bg-white/5"
            >
              {link.label}
            </button>
          ))}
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
    </header>
  );
}
