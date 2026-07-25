import { Navigate } from 'react-router-dom';
import { useAdminAuth } from '@/context/AdminAuthContext';

export default function AdminProtectedRoute({ children, requireSuperAdmin = false }) {
  const { isAuthenticated, isSuperAdmin, loading } = useAdminAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-void-950">
        <div className="h-8 w-8 rounded-full border-2 border-white/10 border-t-trace-400 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (requireSuperAdmin && !isSuperAdmin) return <Navigate to="/" replace />;

  return children;
}
