import { apiClient, IS_DEMO_MODE } from './api';
import { FieldWorker, IssueStatus } from '@/types';
import { MOCK_FIELD_WORKERS } from '@/mock-data';
import { IssueDto, formatImageUrl } from './issueService';

export interface UpdateProgressInput {
  status: IssueStatus;
  notes: string;
}

export interface SubmitEvidenceInput {
  beforeImageFile?: File;
  beforeBase64?: string;
  afterImageFile?: File;
  afterBase64?: string;
  notes: string;
}

export interface UserDetail {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  role: string;
  departmentId?: number;
  departmentName?: string;
  workerStatus?: string;
  activeTasksCount?: number;
  completedTasksCount?: number;
  isActive: boolean;
}

export const workerService = {
  async getWorkers(departmentId?: string | number): Promise<FieldWorker[]> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.get<UserDetail[]>('/users', {
        params: { role: 'FieldWorker', departmentId: departmentId ? Number(departmentId) : undefined },
      });
      return response.data.map((u) => ({
        id: u.id,
        name: u.fullName,
        email: u.email,
        phone: u.phone || '',
        departmentId: String(u.departmentId || ''),
        departmentName: u.departmentName || '',
        activeTasksCount: u.activeTasksCount ?? 0,
        completedTasksCount: u.completedTasksCount ?? 0,
        status: (u.workerStatus as any) || 'Available',
      }));
    }

    if (departmentId) {
      return MOCK_FIELD_WORKERS.filter((w) => String(w.departmentId) === String(departmentId));
    }
    return MOCK_FIELD_WORKERS;
  },

  async getMyTasks(): Promise<IssueDto[]> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.get<IssueDto[]>('/worker/my-tasks');
      return response.data.map((t) => ({
        ...t,
        images: t.images?.map(formatImageUrl) || [],
      }));
    }
    return [];
  },

  async updateProgress(issueId: string, input: UpdateProgressInput): Promise<IssueDto> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.post<IssueDto>(`/issues/${issueId}/progress`, input);
      const data = response.data;
      return {
        ...data,
        images: data.images?.map(formatImageUrl) || [],
      };
    }
    throw new Error('Real API required for worker operations.');
  },

  async submitEvidence(issueId: string, input: SubmitEvidenceInput): Promise<IssueDto> {
    if (!IS_DEMO_MODE) {
      // If image files are present, submit via multipart/form-data POST /api/issues/{id}/evidence/upload
      if (input.beforeImageFile || input.afterImageFile) {
        const formData = new FormData();
        formData.append('notes', input.notes);
        if (input.beforeImageFile) formData.append('beforeImageFile', input.beforeImageFile);
        if (input.afterImageFile) formData.append('afterImageFile', input.afterImageFile);

        const response = await apiClient.post<IssueDto>(`/issues/${issueId}/evidence/upload`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        const data = response.data;
        return {
          ...data,
          images: data.images?.map(formatImageUrl) || [],
        };
      }

      // JSON submission with Base64
      const response = await apiClient.post<IssueDto>(`/issues/${issueId}/evidence`, {
        notes: input.notes,
        beforeBase64: input.beforeBase64,
        afterBase64: input.afterBase64,
      });
      const data = response.data;
      return {
        ...data,
        images: data.images?.map(formatImageUrl) || [],
      };
    }

    throw new Error('Real API required for worker operations.');
  },

  async getWorkerHistory(): Promise<IssueDto[]> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.get<IssueDto[]>('/worker/history');
      return response.data.map((h) => ({
        ...h,
        images: h.images?.map(formatImageUrl) || [],
      }));
    }
    return [];
  },
};
