import React, { createContext, useContext, useState, useEffect } from 'react';

interface User { username: string; role: string; }
interface AuthCtx { user: User | null; login: (u: string, p: string) => boolean; logout: () => void; }

const USERS: Record<string, { password: string; role: string }> = {
  admin:   { password: 'admin123',   role: 'admin'   },
  analyst: { password: 'analyst123', role: 'analyst' },
};

const AuthContext = createContext<AuthCtx>({ user: null, login: () => false, logout: () => {} });

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    try { return JSON.parse(localStorage.getItem('pg_user') || 'null'); } catch { return null; }
  });

  const login = (username: string, password: string): boolean => {
    const u = USERS[username.toLowerCase()];
    if (u && u.password === password) {
      const usr = { username: username.toLowerCase(), role: u.role };
      setUser(usr);
      localStorage.setItem('pg_user', JSON.stringify(usr));
      return true;
    }
    return false;
  };

  const logout = () => { setUser(null); localStorage.removeItem('pg_user'); };

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);

export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  if (!user) { window.location.href = '/login'; return null; }
  return <>{children}</>;
};
