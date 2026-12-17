import { apiClient } from './api';
import { User, UserRole } from '@/types';
import { MOCK_USERS } from '@/mock-data';

export interface LoginRequest {
  email: string;
  password?: string;
  role?: UserRole;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password?: string;
  phone?: string;
}

export const authService = {
  async login(data: LoginRequest): Promise<{ token: string; user: User }> {
    try {
      const response = await apiClient.post('/auth/login', data);
      return response.data;
    } catch {
      // Fallback for frontend demo mode
      const found = MOCK_USERS.find((u) => u.email.toLowerCase() === data.email.toLowerCase()) || {
        id: `user-${Date.now()}`,
        name: data.email.split('@')[0],
        email: data.email,
        role: (data.role || 'Citizen') as UserRole,
        createdAt: new Date().toISOString(),
      };
      return {
        token: 'mock-jwt-token-' + Date.now(),
        user: found,
      };
    }
  },

  async register(data: RegisterRequest): Promise<{ token: string; user: User }> {
    try {
      const response = await apiClient.post('/auth/register', data);
      return response.data;
    } catch {
      const newUser: User = {
        id: `citizen-${Date.now()}`,
        name: data.name,
        email: data.email,
        role: 'Citizen',
        phone: data.phone,
        createdAt: new Date().toISOString().split('T')[0],
      };
      return {
        token: 'mock-jwt-token-' + Date.now(),
        user: newUser,
      };
    }
  },

  async getCurrentUser(): Promise<User> {
    try {
      const response = await apiClient.get('/auth/me');
      return response.data;
    } catch {
      return MOCK_USERS[0];
    }
  },
};
