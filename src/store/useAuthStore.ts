import { create } from 'zustand';
import { api } from '../lib/api';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  phone?: string;
  avatar?: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: any) => Promise<User>;
  signup: (formData: any) => Promise<User>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<User | null>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  clearError: () => set({ error: null }),

  login: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.post('/auth/login', credentials);
      const user = data.user || data.data?.user || data.data;
      set({ user, isAuthenticated: true, isLoading: false });
      return user;
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Login failed';
      set({ error: errMsg, isLoading: false });
      throw new Error(errMsg);
    }
  },

  signup: async (formData) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.post('/auth/signup', formData);
      const user = data.user || data.data?.user || data.data;
      set({ user, isAuthenticated: true, isLoading: false });
      return user;
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Registration failed';
      set({ error: errMsg, isLoading: false });
      throw new Error(errMsg);
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.error('Logout error on server:', err);
    } finally {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  checkAuth: async () => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.get('/auth/me');
      const user = data.user || data.data?.user || data.data;
      set({ user, isAuthenticated: !!user, isLoading: false });
      return user;
    } catch (err) {
      set({ user: null, isAuthenticated: false, isLoading: false });
      return null;
    }
  },
}));
