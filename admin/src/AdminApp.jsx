import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import AdminProtectedRoute from '@/components/admin/AdminProtectedRoute';
import AdminLayout from '@/components/admin/AdminLayout';

const AdminLoginPage = lazy(() => import('@/pages/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('@/pages/AdminDashboardPage'));
const AdminServicesPage = lazy(() => import('@/pages/AdminServicesPage'));
const AdminTechnologiesPage = lazy(() => import('@/pages/AdminTechnologiesPage'));
const AdminProjectsPage = lazy(() => import('@/pages/AdminProjectsPage'));
const AdminTeamPage = lazy(() => import('@/pages/AdminTeamPage'));
const AdminTestimonialsPage = lazy(() => import('@/pages/AdminTestimonialsPage'));
const AdminQuotesPage = lazy(() => import('@/pages/AdminQuotesPage'));
const AdminContactPage = lazy(() => import('@/pages/AdminContactPage'));
const AdminNotificationsPage = lazy(() => import('@/pages/AdminNotificationsPage'));
const AdminEmailTemplatesPage = lazy(() => import('@/pages/AdminEmailTemplatesPage'));
const AdminAnalyticsPage = lazy(() => import('@/pages/AdminAnalyticsPage'));
const AdminSecurityPage = lazy(() => import('@/pages/AdminSecurityPage'));
const AdminsManagementPage = lazy(() => import('@/pages/AdminsManagementPage'));
const IntegrationsPage = lazy(() => import('@/pages/IntegrationsPage'));
const AdminHiringPage = lazy(() => import('@/pages/AdminHiringPage'));
const AdminJobsPage = lazy(() => import('@/pages/AdminJobsPage'));
const AdminApplicationsPage = lazy(() => import('@/pages/AdminApplicationsPage'));
const AdminEmployeesPage = lazy(() => import('@/pages/AdminEmployeesPage'));
const AdminCertificatesPage = lazy(() => import('@/pages/AdminCertificatesPage'));
const AdminWorkforcePage = lazy(() => import('@/pages/AdminWorkforcePageV2'));
const AdminFinancePage = lazy(() => import('@/pages/AdminFinancePage'));
const AdminClientProjectsPage = lazy(() => import('@/pages/AdminClientProjectsPage'));
const AdminProductsPage = lazy(() => import('@/pages/AdminProductsPage'));
const AdminMaintenancePage = lazy(() => import('@/pages/AdminMaintenancePage'));

function RouteFallback() {
  return (
    <div className="space-y-5" role="status" aria-live="polite" aria-label="Loading page">
      <div className="h-9 w-56 max-w-full rounded-xl bg-white/[.05] animate-pulse" />
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((item) => <div key={item} className="h-28 rounded-2xl bg-white/[.04] animate-pulse" />)}
      </div>
      <div className="h-72 rounded-2xl bg-white/[.04] animate-pulse" />
      <span className="sr-only">Loading page…</span>
    </div>
  );
}

// This IS the whole app now - no /admin prefix needed (that only made
// sense when this was mounted inside the public site's router).
// AdminAuthProvider/ThemeProvider are hoisted to main.jsx.
export default function AdminApp() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/login" element={<AdminLoginPage />} />
      <Route
        path="/*"
        element={
          <AdminProtectedRoute>
            <AdminLayout>
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                <Route path="/" element={<AdminDashboardPage />} />
                <Route path="/services" element={<AdminServicesPage />} />
                <Route path="/technologies" element={<AdminTechnologiesPage />} />
                <Route path="/projects" element={<AdminProjectsPage />} />
                <Route path="/team" element={<AdminTeamPage />} />
                <Route path="/testimonials" element={<AdminTestimonialsPage />} />
                <Route path="/quotes" element={<AdminQuotesPage />} />
                <Route path="/contact" element={<AdminContactPage />} />
                <Route path="/email-templates" element={<AdminEmailTemplatesPage />} />
                <Route path="/notifications" element={<AdminNotificationsPage />} />
                <Route path="/analytics" element={<AdminAnalyticsPage />} />
                <Route path="/security" element={<AdminSecurityPage />} />
                <Route path="/hiring" element={<AdminHiringPage />} />
                <Route path="/hiring/jobs" element={<AdminJobsPage />} />
                <Route path="/hiring/applications" element={<AdminApplicationsPage />} />
                <Route path="/hiring/employees" element={<AdminEmployeesPage />} />
                <Route path="/hiring/certificates" element={<AdminCertificatesPage />} />
                <Route path="/finance" element={<AdminFinancePage />} />
                <Route path="/client-projects" element={<AdminClientProjectsPage />} />
                <Route path="/products" element={<AdminProductsPage />} />
                <Route path="/maintenance-projects" element={<AdminMaintenancePage />} />
                <Route path="/workforce" element={<AdminWorkforcePage />} />
                <Route
                  path="/admins"
                  element={
                    <AdminProtectedRoute requireSuperAdmin>
                      <AdminsManagementPage />
                    </AdminProtectedRoute>
                  }
                />
                <Route
                  path="/integrations"
                  element={
                    <AdminProtectedRoute requireSuperAdmin>
                      <IntegrationsPage />
                    </AdminProtectedRoute>
                  }
                />
                </Routes>
              </Suspense>
            </AdminLayout>
          </AdminProtectedRoute>
        }
        />
      </Routes>
    </Suspense>
  );
}
