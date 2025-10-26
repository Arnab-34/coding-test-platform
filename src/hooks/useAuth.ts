// src/hooks/useAuth.ts
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import toast from 'react-hot-toast';
import { IUserResponse, LoginCredentials, RegisterData } from '@/lib/types/user.types';
import { API_ROUTES, SUCCESS_MESSAGES, ERROR_MESSAGES } from '@/lib/utils/constants';

interface UseAuthReturn {
  user: IUserResponse | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<IUserResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const isAuthenticated = user !== null;

  // Check authentication status
  const checkAuth = async () => {
    try {
      setIsLoading(true);
      // You can implement a /api/auth/me endpoint to get current user
      // For now, we'll check if user exists in state
      const token = document.cookie
        .split('; ')
        .find((row) => row.startsWith('auth_token='));
      
      if (!token) {
        setUser(null);
      }
    } catch (error) {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Login function
  const login = async (credentials: LoginCredentials) => {
    try {
      setIsLoading(true);
      const response = await axios.post(API_ROUTES.AUTH.LOGIN, credentials);
      
      setUser(response.data.user);
      toast.success(SUCCESS_MESSAGES.LOGIN_SUCCESS);

      // Redirect based on role
      if (response.data.user.role === 'admin') {
        router.push('/admin/dashboard');
      } else {
        router.push('/dashboard');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || ERROR_MESSAGES.INVALID_CREDENTIALS;
      toast.error(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Register function
  const register = async (data: RegisterData) => {
    try {
      setIsLoading(true);
      const response = await axios.post(API_ROUTES.AUTH.REGISTER, data);
      
      setUser(response.data.user);
      toast.success(SUCCESS_MESSAGES.REGISTER_SUCCESS);
      router.push('/dashboard');
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || ERROR_MESSAGES.SERVER_ERROR;
      toast.error(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Logout function
  const logout = async () => {
    try {
      setIsLoading(true);
      await axios.post(API_ROUTES.AUTH.LOGOUT);
      
      setUser(null);
      toast.success(SUCCESS_MESSAGES.LOGOUT_SUCCESS);
      router.push('/login');
    } catch (error: any) {
      toast.error('Failed to logout');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Check auth on mount
  useEffect(() => {
    checkAuth();
  }, []);

  return {
    user,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout,
    checkAuth,
  };
}

