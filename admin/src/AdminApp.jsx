import { Routes, Route } from 'react-router-dom';
import AdminProtectedRoute from '@/components/admin/AdminProtectedRoute';
import AdminLayout from '@/components/admin/AdminLayout';
import AdminLoginPage from '@/pages/AdminLoginPage';
import AdminDashboardPage from '@/pages/AdminDashboardPage';
import AdminServicesPage from '@/pages/AdminServicesPage';
import AdminTechnologiesPage from '@/pages/AdminTechnologiesPage';
import AdminProjectsPage from '@/pages/AdminProjectsPage';
import AdminTeamPage from '@/pages/AdminTeamPage';
import AdminTestimonialsPage from '@/pages/AdminTestimonialsPage';
import AdminQuotesPage from '@/pages/AdminQuotesPage';
import AdminContactPage from '@/pages/AdminContactPage';
import AdminNotificationsPage from '@/pages/AdminNotificationsPage';
import AdminEmailTemplatesPage from '@/pages/AdminEmailTemplatesPage';
import AdminAnalyticsPage from '@/pages/AdminAnalyticsPage';
import AdminSecurityPage from '@/pages/AdminSecurityPage';
import AdminsManagementPage from '@/pages/AdminsManagementPage';
import AdminHiringPage from '@/pages/AdminHiringPage';
import AdminJobsPage from '@/pages/AdminJobsPage';
import AdminApplicationsPage from '@/pages/AdminApplicationsPage';
import AdminEmployeesPage from '@/pages/AdminEmployeesPage';
import AdminCertificatesPage from '@/pages/AdminCertificatesPage';

// This IS the whole app now - no /admin prefix needed (that only made
// sense when this was mounted inside the public site's router).
// AdminAuthProvider/ThemeProvider are hoisted to main.jsx.
export default function AdminApp() {
  return (
    <Routes>
      <Route path="/login" element={<AdminLoginPage />} />
      <Route
        path="/*"
        element={
          <AdminProtectedRoute>
            <AdminLayout>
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
                <Route
                  path="/admins"
                  element={
                    <AdminProtectedRoute requireSuperAdmin>
                      <AdminsManagementPage />
                    </AdminProtectedRoute>
                  }
                />
              </Routes>
            </AdminLayout>
          </AdminProtectedRoute>
        }
      />
    </Routes>
  );
}
