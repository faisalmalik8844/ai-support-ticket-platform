import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types/user';
import { authService } from '../services/authService';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  isStaff: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('user_profile');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return null;
      }
    }
    return null;
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('access_token'));
  const [loading, setLoading] = useState<boolean>(true);

  // Fetch current user if token exists on initial mount
  useEffect(() => {
    const fetchUser = async () => {
      const storedToken = localStorage.getItem('access_token');
      if (storedToken) {
        try {
          const profile = await authService.getCurrentUser();
          setUser(profile);
          localStorage.setItem('user_profile', JSON.stringify(profile));
        } catch (err: any) {
          if (err.response?.status === 401) {
            localStorage.removeItem('access_token');
            localStorage.removeItem('user_profile');
            setToken(null);
            setUser(null);
          }
        }
      }
      setLoading(false);
    };

    fetchUser();
  }, []);

  const login = async (email: string, password: string) => {
    const tokenData = await authService.login(email, password);
    localStorage.setItem('access_token', tokenData.access_token);
    setToken(tokenData.access_token);

    // Try to fetch profile from /api/auth/me
    try {
      const profile = await authService.getCurrentUser();
      setUser(profile);
      localStorage.setItem('user_profile', JSON.stringify(profile));
    } catch {
      // Graceful fallback if /api/auth/me is not loaded on older backend
      const isStaffUser = email.toLowerCase().includes('staff') || email.toLowerCase().includes('admin');
      const fallbackUser: User = {
        id: 0,
        name: email.split('@')[0],
        email: email,
        role: isStaffUser ? 'staff' : 'customer',
      };
      setUser(fallbackUser);
      localStorage.setItem('user_profile', JSON.stringify(fallbackUser));
    }
  };

  const register = async (name: string, email: string, password: string) => {
    const registeredUser = await authService.register(name, email, password);
    if (registeredUser) {
      localStorage.setItem('user_profile', JSON.stringify(registeredUser));
      setUser(registeredUser);
    }
    // After registration, auto login
    await login(email, password);
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_profile');
    setToken(null);
    setUser(null);
  };

  const isStaff = user?.role === 'staff' || user?.role === 'admin';
  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        isStaff,
        isAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
