import { createContext, useCallback, useContext, useState } from 'react';
import { api } from '../services/api';
import { isTokenExpired } from '../utils/auth';

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(readStoredUser);

  const login = useCallback(async (email, password) => {
    const data = await api.post('/auth/login', { email, password });

    const userData = {
      userId: data.userId,
      name: data.name || '',
      role: data.role,
      email: email.trim().toLowerCase(),
    };

    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(userData));

    setToken(data.token);
    setUser(userData);

    return userData;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }, []);

  const expired = Boolean(token) && isTokenExpired(token);

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token) && !expired,
    isExpired: expired,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
