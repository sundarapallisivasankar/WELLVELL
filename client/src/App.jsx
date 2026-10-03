import { useEffect, useState, Suspense, lazy } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import FloatingActions from '@/components/layout/FloatingActions';
import CookieConsent from '@/components/layout/CookieConsent';
import IntroAnimation from '@/components/intro/IntroAnimation';
import { NavVisibilityProvider } from '@/context/NavVisibilityContext';
import { trackPageView } from '@/services/analyticsService';
import { hasAnalyticsConsent } from '@/utils/cookieConsent';

// Home stays eager since it's the most common landing route; everything
// else is code-split so a visitor requesting a quote isn't downloading
// the client-portal bundle too.
import Home from '@/pages/Home';
const ServicesPage = lazy(() => import('@/pages/ServicesPage'));
const ServiceDetailPage = lazy(() => import('@/pages/ServiceDetailPage'));
const ProjectsPage = lazy(() => import('@/pages/ProjectsPage'));
const ProjectDetailPage = lazy(() => import('@/pages/ProjectDetailPage'));
const QuotePage = lazy(() => import('@/pages/QuotePage'));
const ContactPage = lazy(() => import('@/pages/ContactPage'));
const ClientPortalPage = lazy(() => import('@/pages/ClientPortalPage'));
const PrivacyPage = lazy(() => import('@/pages/PrivacyPage'));
const TermsPage = lazy(() => import('@/pages/TermsPage'));
const CareersPage = lazy(() => import('@/pages/CareersPage'));
const CareerDetailPage = lazy(() => import('@/pages/CareerDetailPage'));
const CareerApplyPage = lazy(() => import('@/pages/CareerApplyPage'));
const CertificateVerifyPage = lazy(() => import('@/pages/CertificateVerifyPage'));
const EmployeePortalPage = lazy(() => import('@/pages/EmployeePortalPageV2'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

function ScrollAndHashManager() {
  const location = useLocation();

  useEffect(() => {
    // Cross-page section links (e.g. Footer's "About") pass a scroll
    // target via router state instead of a URL hash, so the address bar
    // stays a clean "/" - state never shows up in the URL. Keyed on
    // location.key (unique per navigation) so it re-fires even when
    // navigating to the same pathname twice in a row.
    const scrollTo = location.state?.scrollTo;
    if (scrollTo) {
      const timer = setTimeout(() => {
        document.getElementById(scrollTo)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
      return () => clearTimeout(timer);
    }
    window.scrollTo({ top: 0 });
  }, [location.pathname, location.key, location.state?.scrollTo]);

  useEffect(() => {
    // Respect the cookie-consent choice: page-view tracking only fires
    // once the visitor has accepted analytics cookies (see
    // components/layout/CookieConsent.jsx). Declining or not having
    // chosen yet means no tracking call goes out.
    if (!hasAnalyticsConsent()) return undefined;

    // Small delay so the destination page's <Seo/> effect has already
    // set document.title before this reads it.
    const timer = setTimeout(() => {
      trackPageView({
        path: location.pathname,
        title: document.title,
        referrer: document.referrer,
      }).catch(() => {}); // analytics failures should never affect the user
    }, 150);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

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
  const location = useLocation();
  const isEmployeePortal = location.pathname.startsWith('/portal/');
  const [showIntro, setShowIntro] = useState(() => {
    return typeof window !== 'undefined' && location.pathname === '/' && !window.sessionStorage.getItem('wellvell-intro-seen');
  });

  const completeIntro = () => {
    window.sessionStorage.setItem('wellvell-intro-seen', '1');
    setShowIntro(false);
  };

  return (
    <NavVisibilityProvider>
      <div className="min-h-screen flex flex-col">
        {showIntro && <IntroAnimation onComplete={completeIntro} />}

        <ScrollAndHashManager />
        {!isEmployeePortal && <Navbar />}

        <main className="flex-1">
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/services/:slug" element={<ServiceDetailPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:slug" element={<ProjectDetailPage />} />
              <Route path="/quote" element={<QuotePage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/client-portal" element={<ClientPortalPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/careers" element={<CareersPage />} />
              <Route path="/careers/:slug" element={<CareerDetailPage />} />
              <Route path="/careers/:slug/apply" element={<CareerApplyPage />} />
              <Route path="/certificates/verify/:code" element={<CertificateVerifyPage />} />
              <Route path="/portal/:empId" element={<EmployeePortalPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>

        {!isEmployeePortal && <Footer />}
        {!isEmployeePortal && <FloatingActions />}
        {!isEmployeePortal && <CookieConsent />}
      </div>
    </NavVisibilityProvider>
  );
}
