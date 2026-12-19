import { apiClient } from './api';
import { UserRole } from '@/types';

export interface AdminUserItem {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  role: UserRole;
  departmentId?: number;
  departmentName?: string;
  workerStatus?: string;
  isActive: boolean;
  createdAt: string;
}

export interface AppointOfficerInput {
  fullName: string;
  email: string;
  phone?: string;
  departmentId: number;
  password: string;
}

export interface AppointWorkerInput {
  fullName: string;
  email: string;
  phone?: string;
  departmentId: number;
  password: string;
}

export interface UpdateProfileInput {
  fullName: string;
  phone?: string;
  avatarUrl?: string;
}

export const userService = {
  async getUsers(role?: string, departmentId?: number, includeInactive = false): Promise<AdminUserItem[]> {
    const response = await apiClient.get<AdminUserItem[]>('/users', {
      params: { role, departmentId, includeInactive },
    });
    return response.data;
  },

  async appointOfficer(input: AppointOfficerInput): Promise<AdminUserItem> {
    const response = await apiClient.post<AdminUserItem>('/users/appoint-officer', input);
    return response.data;
  },

  async appointWorker(input: AppointWorkerInput): Promise<AdminUserItem> {
    const response = await apiClient.post<AdminUserItem>('/users/appoint-worker', input);
    return response.data;
  },

  async getProfile(userId: string): Promise<AdminUserItem> {
    const response = await apiClient.get<AdminUserItem>(`/users/${userId}`);
    return response.data;
  },

  async updateProfile(userId: string, input: UpdateProfileInput): Promise<AdminUserItem> {
    const response = await apiClient.put<AdminUserItem>(`/users/${userId}`, input);
    return response.data;
  },

  async updateUserStatus(userId: string, isActive: boolean): Promise<void> {
    await apiClient.patch(`/users/${userId}/status`, null, {
      params: { isActive },
    });
  },
};
