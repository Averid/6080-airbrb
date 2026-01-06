import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api';

// Simple auth context that stores token in localStorage.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      const storedEmail = localStorage.getItem('email');
      const storedName = localStorage.getItem('name');
      setUser({ email: storedEmail || 'Logged in user', name: storedName || '' });
    } else {
      localStorage.removeItem('token');
      localStorage.removeItem('email');
      localStorage.removeItem('name');
      setUser(null);
    }
  }, [token]);

  const value = useMemo(() => ({
    user,
    token,
    login: async (email, password) => {
      const res = await api.login({ email, password });
      localStorage.setItem('email', email);
      localStorage.setItem('name', res?.name || '');
      setToken(res?.token);
    },
    register: async (name, email, password) => {
      const res = await api.register({ name, email, password });
      localStorage.setItem('email', email);
      localStorage.setItem('name', name);
      setToken(res?.token);
    },
    logout: async () => {
      try { await api.logout(); } catch (_) { /* ignore */ }
      setToken(null);
    },
  }), [user, token]);

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}





