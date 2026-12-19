import { apiClient, IS_DEMO_MODE } from './api';
import { User, UserRole } from '@/types';
import { MOCK_USERS } from '@/mock-data';

export interface LoginRequest {
  email: string;
  password?: string;
  role?: UserRole;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password?: string;
  phone?: string;
}

function normalizeUser(raw: any): User {
  return {
    id: String(raw?.id ?? ''),
    name: raw?.name ?? raw?.fullName ?? '',
    email: raw?.email ?? '',
    role: raw?.role as UserRole,
    avatar: raw?.avatar ?? raw?.avatarUrl ?? undefined,
    phone: raw?.phone ?? undefined,
    departmentId: raw?.departmentId != null ? String(raw.departmentId) : undefined,
    departmentName: raw?.departmentName ?? undefined,
    createdAt: raw?.createdAt ?? '',
  };
}

export const authService = {
  async login(data: LoginRequest): Promise<{ token: string; user: User }> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.post('/auth/login', {
        email: data.email,
        password: data.password,
      });
      const result = response.data;
      if (typeof window !== 'undefined' && result.token) {
        localStorage.setItem('fixmyarea_jwt_token', result.token);
      }
      return {
        token: result.token,
        user: normalizeUser(result.user),
      };
    }

    // Demo Mode Fallback
    const found = MOCK_USERS.find((u) => u.email.toLowerCase() === data.email.toLowerCase()) || {
      id: `user-${Date.now()}`,
      name: data.email.split('@')[0],
      email: data.email,
      role: (data.role || 'Citizen') as UserRole,
      createdAt: new Date().toISOString().split('T')[0],
    };

    const mockToken = 'mock-jwt-token-' + Date.now();
    if (typeof window !== 'undefined') {
      localStorage.setItem('fixmyarea_jwt_token', mockToken);
    }

    return {
      token: mockToken,
      user: found,
    };
  },

  async register(data: RegisterRequest): Promise<{ token: string; user: User }> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.post('/auth/register', {
        fullName: data.fullName,
        email: data.email,
        password: data.password,
        phone: data.phone,
      });
      const result = response.data;
      if (typeof window !== 'undefined' && result.token) {
        localStorage.setItem('fixmyarea_jwt_token', result.token);
      }
      return {
        token: result.token,
        user: normalizeUser(result.user),
      };
    }

    // Demo Mode Fallback
    const newUser: User = {
      id: `citizen-${Date.now()}`,
      name: data.fullName,
      email: data.email,
      role: 'Citizen',
      phone: data.phone,
      createdAt: new Date().toISOString().split('T')[0],
    };

    const mockToken = 'mock-jwt-token-' + Date.now();
    if (typeof window !== 'undefined') {
      localStorage.setItem('fixmyarea_jwt_token', mockToken);
    }

    return {
      token: mockToken,
      user: newUser,
    };
  },

  async getCurrentUser(): Promise<User> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.get('/auth/me');
      return normalizeUser(response.data);
    }

    return MOCK_USERS[0];
  },
};
