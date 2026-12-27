import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import { toast } from 'sonner';

export interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  isActive: boolean;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthContextType extends AuthState {
  login: (usernameOrEmail: string, password: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
  });
  const navigate = useNavigate();

  const login = useCallback(async (usernameOrEmail: string, password: string) => {
    try {
      const response = await api.post<{
        accessToken: string;
        refreshToken: string;
        expiresAt: string;
        user: User;
      }>('/auth/login', { usernameOrEmail, password });

      const { accessToken, refreshToken, user } = response.data;
      localStorage.setItem('access_token', accessToken);
      localStorage.setItem('refresh_token', refreshToken);

      setState({ user, isAuthenticated: true, isLoading: false });
      toast.success('ورود با موفقیت انجام شد');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'خطا در ورود');
      throw error;
    }
  }, [navigate]);

  const logout = useCallback(() => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setState({ user: null, isAuthenticated: false, isLoading: false });
    toast.success('خروج با موفقیت انجام شد');
    navigate('/login');
  }, [navigate]);

  const checkAuth = useCallback(() => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      setState({ user: null, isAuthenticated: false, isLoading: false });
      return;
    }

    api
      .get<{ user: User }>('/auth/me')
      .then((response) => {
        setState({ user: response.data.user, isAuthenticated: true, isLoading: false });
      })
      .catch(() => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        setState({ user: null, isAuthenticated: false, isLoading: false });
        navigate('/login');
      });
  }, [navigate]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <AuthContext.Provider value={{ ...state, login, logout, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
