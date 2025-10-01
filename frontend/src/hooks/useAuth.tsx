import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

interface User {
  id: number;
  nome: string;
  email: string;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  login: (token: string, user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('locadora.auth');
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as { token: string; user: User };
        setToken(parsed.token);
        setUser(parsed.user);
      } catch (error) {
        localStorage.removeItem('locadora.auth');
      }
    }
  }, []);

  const value = useMemo(() => ({
    user,
    token,
    login: (newToken: string, newUser: User) => {
      setToken(newToken);
      setUser(newUser);
      localStorage.setItem('locadora.auth', JSON.stringify({ token: newToken, user: newUser }));
    },
    logout: () => {
      setToken(null);
      setUser(null);
      localStorage.removeItem('locadora.auth');
    }
  }), [user, token]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return context;
}
