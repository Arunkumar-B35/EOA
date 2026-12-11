import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    const token = localStorage.getItem('onboardai_token');
    if (!token) {
      setUser(null);
      setEmployee(null);
      setLoading(false);
      return;
    }

    try {
      const res = await authApi.me();
      setUser(res.data.user);
      setEmployee(res.data.employee || null);
    } catch {
      localStorage.removeItem('onboardai_token');
      setUser(null);
      setEmployee(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
    const handleUnauthorized = () => {
      setUser(null);
      setEmployee(null);
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [refreshProfile]);

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    localStorage.setItem('onboardai_token', res.data.token);
    setUser(res.data.user);
    setEmployee(res.data.employee || null);
    return res.data;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore logout network errors
    } finally {
      localStorage.removeItem('onboardai_token');
      setUser(null);
      setEmployee(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        employee,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        login,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

