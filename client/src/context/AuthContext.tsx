import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  updateUserStorage: (addedBytes: number) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem('blinksend_token') || localStorage.getItem('qrshare_token')
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      api
        .getProfile()
        .then((res) => {
          setUser(res.user);
        })
        .catch(() => {
          localStorage.removeItem('blinksend_token');
          localStorage.removeItem('qrshare_token');
          setToken(null);
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = (newToken: string, newUser: User) => {
    localStorage.setItem('blinksend_token', newToken);
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem('blinksend_token');
    localStorage.removeItem('qrshare_token');
    setToken(null);
    setUser(null);
  };

  const updateUserStorage = (addedBytes: number) => {
    if (user) {
      setUser({ ...user, storageUsed: user.storageUsed + addedBytes });
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, updateUserStorage }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
