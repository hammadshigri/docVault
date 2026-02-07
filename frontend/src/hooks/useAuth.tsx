'use client';

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';
import { User, AuthState, LoginCredentials, RegisterCredentials } from '@/types';
import toast from 'react-hot-toast';

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<boolean>;
  register: (credentials: RegisterCredentials) => Promise<boolean>;
  logout: () => void;
  checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isLoading: true,
    isAuthenticated: false,
  });

  const checkAuth = useCallback(async () => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (!token) {
      setState({
        user: null,
        token: null,
        isLoading: false,
        isAuthenticated: false,
      });
      return;
    }

    try {
      const response = await authApi.getMe();
      
      if (response.success && response.data?.user) {
        const user = response.data.user as User;
        localStorage.setItem('user', JSON.stringify(user));
        
        setState({
          user,
          token,
          isLoading: false,
          isAuthenticated: true,
        });
      } else {
        throw new Error('Invalid response');
      }
    } catch {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      setState({
        user: null,
        token: null,
        isLoading: false,
        isAuthenticated: false,
      });
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = async (credentials: LoginCredentials): Promise<boolean> => {
    try {
      setState(prev => ({ ...prev, isLoading: true }));
      
      const response = await authApi.login(credentials);
      
      if (response.success && response.data) {
        const { user, token } = response.data as { user: User; token: string };
        
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        setState({
          user,
          token,
          isLoading: false,
          isAuthenticated: true,
        });
        
        toast.success(`Welcome back, ${user.name}!`);
        router.push('/dashboard');
        return true;
      }
      
      throw new Error('Login failed');
    } catch (error: unknown) {
      setState(prev => ({ ...prev, isLoading: false }));
      
      const axiosError = error as { response?: { data?: { error?: { message?: string } } } };
      const message = axiosError.response?.data?.error?.message || 'Login failed. Please try again.';
      toast.error(message);
      return false;
    }
  };

  const register = async (credentials: RegisterCredentials): Promise<boolean> => {
    try {
      setState(prev => ({ ...prev, isLoading: true }));
      
      const response = await authApi.register(credentials);
      
      if (response.success && response.data) {
        setState(prev => ({ ...prev, isLoading: false }));
        toast.success('Registration successful! Please log in.');
        router.push('/login');
        return true;
      }
      
      throw new Error('Registration failed');
    } catch (error: unknown) {
      setState(prev => ({ ...prev, isLoading: false }));
      
      const axiosError = error as { response?: { data?: { error?: { message?: string } } } };
      const message = axiosError.response?.data?.error?.message || 'Registration failed. Please try again.';
      toast.error(message);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    setState({
      user: null,
      token: null,
      isLoading: false,
      isAuthenticated: false,
    });
    
    toast.success('Logged out successfully');
    router.push('/login');
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        register,
        logout,
        checkAuth,
      }}
    >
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
