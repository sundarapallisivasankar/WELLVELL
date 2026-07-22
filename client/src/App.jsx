import { useEffect, useState, Suspense, lazy } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import FloatingActions from '@/components/layout/FloatingActions';
import IntroAnimation from '@/components/intro/IntroAnimation';

// Home stays eager since it's the most common landing route; everything
// else is code-split so a visitor requesting a quote isn't downloading
// the client-portal bundle too.
import Home from '@/pages/Home';
const ProjectsPage = lazy(() => import('@/pages/ProjectsPage'));
const QuotePage = lazy(() => import('@/pages/QuotePage'));
const ContactPage = lazy(() => import('@/pages/ContactPage'));
const ClientPortalPage = lazy(() => import('@/pages/ClientPortalPage'));
const PrivacyPage = lazy(() => import('@/pages/PrivacyPage'));
const TermsPage = lazy(() => import('@/pages/TermsPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

function ScrollAndHashManager() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      // Give the target route a tick to render before scrolling to it.
      const id = location.hash.replace('#', '');
      const timer = setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
      return () => clearTimeout(timer);
    }
    window.scrollTo({ top: 0 });
  }, [location.pathname, location.hash]);

  return null;
}

function RouteFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="h-8 w-8 rounded-full border-2 border-white/10 border-t-trace-400 animate-spin" />
    </div>
  );
}

export default function App() {
  const [showIntro, setShowIntro] = useState(() => {
    return typeof window !== 'undefined' && !window.sessionStorage.getItem('nexbuild-intro-seen');
  });

  const completeIntro = () => {
    window.sessionStorage.setItem('nexbuild-intro-seen', '1');
    setShowIntro(false);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {showIntro && <IntroAnimation onComplete={completeIntro} />}

      <ScrollAndHashManager />
      <Navbar />

      <main className="flex-1">
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/quote" element={<QuotePage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/client-portal" element={<ClientPortalPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>

      <Footer />
      <FloatingActions />
    </div>
  );
}
