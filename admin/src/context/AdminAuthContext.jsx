import { createContext, useContext, useEffect, useState } from 'react';
import { loginClient, getCurrentUser } from '@/services/authService';

const AdminAuthContext = createContext(null);
const TOKEN_KEY = 'wellvell-token';

// Reuses the same JWT/User system as the client portal (authService.js)
// - admin, super-admin, and client are all one User collection, so
// there's no separate admin auth endpoint to wire up.
export function AdminAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = window.localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setLoading(false);
      return;
    }
    getCurrentUser()
      .then((res) => setUser(res.data ?? res))
      .catch(() => window.localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const res = await loginClient({ email, password });
    const payload = res.data ?? res;
    if (payload.user.role !== 'admin' && payload.user.role !== 'super-admin') {
      throw new Error('This account does not have admin access');
    }
    window.localStorage.setItem(TOKEN_KEY, payload.token);
    setUser(payload.user);
    return payload.user;
  };

  const logout = () => {
    window.localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  };

  return (
    <AdminAuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        isAuthenticated: !!user,
        isSuperAdmin: user?.role === 'super-admin',
        canWrite: user?.role === 'super-admin' || !!user?.permissions?.canWrite,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export const useAdminAuth = () => {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  return ctx;
};
