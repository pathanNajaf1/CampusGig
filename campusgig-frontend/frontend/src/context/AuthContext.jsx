import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as authApi from '../api/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('campusgig_token');
    const cachedUser = localStorage.getItem('campusgig_user');

    if (token && cachedUser) {
      setUser(JSON.parse(cachedUser));
      // Refresh from server in the background to catch any profile changes
      authApi
        .getMe()
        .then((res) => {
          setUser(res.data);
          localStorage.setItem('campusgig_user', JSON.stringify(res.data));
        })
        .catch(() => {
          // Interceptor already handles 401 redirect/cleanup
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const persistSession = (data) => {
    const { token, ...userData } = data;
    localStorage.setItem('campusgig_token', token);
    localStorage.setItem('campusgig_user', JSON.stringify(userData));
    setUser(userData);
  };

  const login = useCallback(async (email, password) => {
    const res = await authApi.login({ email, password });
    persistSession(res.data);
    return res.data;
  }, []);

  const register = useCallback(async (payload) => {
    const res = await authApi.register(payload);
    persistSession(res.data);
    return res.data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('campusgig_token');
    localStorage.removeItem('campusgig_user');
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const res = await authApi.getMe();
    setUser(res.data);
    localStorage.setItem('campusgig_user', JSON.stringify(res.data));
    return res.data;
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
