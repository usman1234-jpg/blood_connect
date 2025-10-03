
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  username: string;
  email: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  userRole: string;
  loading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAdmin: () => boolean;
  canEdit: () => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('Auth hook initializing...');
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error('Error parsing saved user:', error);
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      if (response.ok) {
        const userData = await response.json();
        setUser(userData.user);
        localStorage.setItem('user', JSON.stringify(userData.user));
        localStorage.setItem('token', userData.token);
        return true;
      } else {
        // Fallback to hardcoded credentials
        if (username === 'main_admin' && password === 'admin123') {
          const adminUser: User = { username: 'main_admin', role: 'main_admin', email: 'admin@example.com' };
          setUser(adminUser);
          localStorage.setItem('user', JSON.stringify(adminUser));
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      // Fallback to hardcoded credentials on network error
      if (username === 'main_admin' && password === 'admin123') {
        const adminUser: User = { username: 'main_admin', role: 'main_admin', email: 'admin@example.com' };
        setUser(adminUser);
        localStorage.setItem('user', JSON.stringify(adminUser));
        return true;
      }
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  const isAdmin = (): boolean => {
    return user?.role === 'admin' || user?.role === 'main_admin';
  };

  const canEdit = (): boolean => {
    return user?.role === 'admin' || user?.role === 'main_admin' || user?.role === 'user';
  };

  const authState = {
    isAuthenticated: !!user,
    loading,
    userRole: user?.role || 'user'
  };

  console.log('Auth state:', authState);

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    userRole: user?.role || 'user',
    loading,
    login,
    logout,
    isAdmin,
    canEdit,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
