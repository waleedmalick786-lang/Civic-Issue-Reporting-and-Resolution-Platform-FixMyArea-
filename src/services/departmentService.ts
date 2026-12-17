import { apiClient } from './api';
import { Department } from '@/types';
import { MOCK_DEPARTMENTS } from '@/mock-data';

export const departmentService = {
  async getDepartments(): Promise<Department[]> {
    try {
      const response = await apiClient.get('/departments');
      return response.data;
    } catch {
      return MOCK_DEPARTMENTS;
    }
  },

  async createDepartment(data: Partial<Department>): Promise<Department> {
    try {
      const response = await apiClient.post('/departments', data);
      return response.data;
    } catch {
      const newDept: Department = {
        id: `dept-${Date.now()}`,
        name: data.name || 'New Department',
        code: data.code || 'ND-00',
        headName: data.headName || 'Unassigned',
        email: data.email || 'dept@fixmyarea.gov',
        phone: data.phone || '+1 800 555 0000',
        activeOfficersCount: 1,
        activeWorkersCount: 5,
        activeIssuesCount: 0,
        resolvedIssuesCount: 0,
      };
      MOCK_DEPARTMENTS.push(newDept);
      return newDept;
    }
  },
};
