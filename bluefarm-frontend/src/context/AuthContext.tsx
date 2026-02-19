import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import API from '../services/api';

interface AuthContextType {
  user: any;
  login: (phone: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any>(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  }, [user]);

  const login = async (phone: string, password: string) => {
    try {
      const res = await API.post('/auth/login', { phone, password });
      const data = res.data;
      if (data.token) {
        localStorage.setItem('token', data.token);
        setUser(data.user);
      } else {
        throw new Error(data.message || 'Login failed');
      }
    } catch (err: any) {
      // axios error has response object
      if (err.response) {
        const d = err.response.data;
        let msg = '';
        if (d.message) msg = d.message;
        else if (d.errors) {
          // validation errors from express-validator
          msg = d.errors.map((e: any) => e.msg).join(', ');
        }
        throw new Error(msg || err.message || 'Login failed');
      }
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
};
