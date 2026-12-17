import { apiClient, IS_DEMO_MODE } from './api';
import { Department, IssuePriority } from '@/types';
import { MOCK_DEPARTMENTS } from '@/mock-data';
import { IssueDto, formatImageUrl } from './issueService';

export interface ApproveIssueInput {
  priority?: IssuePriority;
  notes?: string;
}

export interface RejectIssueInput {
  rejectionReason: string;
}

export interface AssignWorkerInput {
  workerId: string;
  priority?: IssuePriority;
  targetDeadline?: string;
  notes?: string;
}

export const departmentService = {
  async getDepartments(): Promise<Department[]> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.get<Department[]>('/departments');
      return response.data;
    }
    return MOCK_DEPARTMENTS;
  },

  async getDepartmentById(id: number | string): Promise<Department | undefined> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.get<Department>(`/departments/${id}`);
      return response.data;
    }
    return MOCK_DEPARTMENTS.find((d) => String(d.id) === String(id));
  },

  async createDepartment(data: Partial<Department>): Promise<Department> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.post<Department>('/departments', data);
      return response.data;
    }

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
  },

  async getIncomingDepartmentIssues(): Promise<IssueDto[]> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.get<IssueDto[]>('/department/incoming-issues');
      return response.data.map((i) => ({
        ...i,
        images: i.images?.map(formatImageUrl) || [],
      }));
    }
    return [];
  },

  async approveIssue(issueId: string, input: ApproveIssueInput): Promise<IssueDto> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.post<IssueDto>(`/issues/${issueId}/approve`, input);
      const data = response.data;
      return {
        ...data,
        images: data.images?.map(formatImageUrl) || [],
      };
    }

    throw new Error('Real API required for department operations.');
  },

  async rejectIssue(issueId: string, input: RejectIssueInput): Promise<IssueDto> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.post<IssueDto>(`/issues/${issueId}/reject`, input);
      const data = response.data;
      return {
        ...data,
        images: data.images?.map(formatImageUrl) || [],
      };
    }

    throw new Error('Real API required for department operations.');
  },

  async assignWorker(issueId: string, input: AssignWorkerInput): Promise<IssueDto> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.post<IssueDto>(`/issues/${issueId}/assign`, input);
      const data = response.data;
      return {
        ...data,
        images: data.images?.map(formatImageUrl) || [],
      };
    }

    throw new Error('Real API required for department operations.');
  },
};
