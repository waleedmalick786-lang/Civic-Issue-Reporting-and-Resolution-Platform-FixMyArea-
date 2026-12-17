import { apiClient, IS_DEMO_MODE, API_BASE_URL } from './api';
import { Issue, IssueStatus, IssuePriority, IssueEvidence } from '@/types';
import { MOCK_ISSUES } from '@/mock-data';

export type IssueDto = Issue;

export interface CreateIssueInput {
  title: string;
  description: string;
  category?: string;
  categoryId: number | string;
  latitude: number;
  longitude: number;
  address: string;
  landmark?: string;
  images?: string[];
  base64Images?: string[];
}

// Helper to format backend relative image paths to full URLs
export function formatImageUrl(path?: string): string {
  if (!path) return 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=600';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  const origin = API_BASE_URL.replace(/\/api\/?$/, '');
  return `${origin}${path.startsWith('/') ? '' : '/'}${path}`;
}

export const issueService = {
  /**
   * GET /api/issues
   */
  async getIssues(params?: { category?: string; status?: IssueStatus; search?: string }): Promise<Issue[]> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.get<Issue[]>('/issues', { params });
      return response.data.map((i) => ({
        ...i,
        images: i.images?.map(formatImageUrl) || [],
      }));
    }

    let filtered = [...MOCK_ISSUES];
    if (params?.category) {
      filtered = filtered.filter((i) => i.category.toLowerCase().includes(params.category!.toLowerCase()));
    }
    if (params?.status) {
      filtered = filtered.filter((i) => i.status === params.status);
    }
    if (params?.search) {
      const query = params.search.toLowerCase();
      filtered = filtered.filter((i) => i.title.toLowerCase().includes(query) || i.description.toLowerCase().includes(query));
    }
    return filtered;
  },

  /**
   * GET /api/issues/{id}
   */
  async getIssueById(id: string): Promise<Issue | undefined> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.get<Issue>(`/issues/${id}`);
      const i = response.data;
      return {
        ...i,
        images: i.images?.map(formatImageUrl) || [],
      };
    }
    return MOCK_ISSUES.find((i) => i.id === id || i.trackingNumber === id);
  },

  /**
   * GET /api/issues/my-issues
   */
  async getMyIssues(): Promise<Issue[]> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.get<Issue[]>('/issues/my-issues');
      return response.data.map((i) => ({
        ...i,
        images: i.images?.map(formatImageUrl) || [],
      }));
    }
    return MOCK_ISSUES;
  },

  /**
   * POST /api/issues (JSON Payload)
   */
  async createIssue(input: CreateIssueInput): Promise<Issue> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.post<Issue>('/issues', {
        title: input.title,
        description: input.description,
        categoryId: Number(input.categoryId) || 1,
        latitude: input.latitude,
        longitude: input.longitude,
        address: input.address,
        landmark: input.landmark,
        base64Images: input.base64Images || input.images || [],
      });
      const created = response.data;
      return {
        ...created,
        images: created.images?.map(formatImageUrl) || [],
      };
    }

    // Demo Mode Fallback
    const newIssue: Issue = {
      id: `FMA-2026-0${MOCK_ISSUES.length + 1}`,
      trackingNumber: `FMA-2026-0${MOCK_ISSUES.length + 1}`,
      title: input.title,
      description: input.description,
      category: input.category || 'General',
      categoryId: String(input.categoryId),
      status: 'Pending',
      priority: 'Medium',
      latitude: input.latitude,
      longitude: input.longitude,
      address: input.address,
      landmark: input.landmark,
      images: input.images || ['https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=600'],
      citizenId: 'user-citizen-1',
      citizenName: 'Alex Johnson',
      citizenEmail: 'citizen@fixmyarea.com',
      upvotesCount: 1,
      hasUpvoted: true,
      timeline: [
        {
          id: `t-${Date.now()}`,
          title: 'Issue Reported',
          description: 'Submitted by citizen.',
          status: 'Pending',
          timestamp: new Date().toLocaleString(),
          actorName: 'Alex Johnson',
          actorRole: 'Citizen',
        },
      ],
      comments: [],
      createdAt: new Date().toLocaleDateString(),
      updatedAt: new Date().toLocaleDateString(),
    };
    MOCK_ISSUES.unshift(newIssue);
    return newIssue;
  },

  /**
   * POST /api/issues/upload (Multipart Form Data)
   */
  async createIssueWithUpload(formData: FormData): Promise<Issue> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.post<Issue>('/issues/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const created = response.data;
      return {
        ...created,
        images: created.images?.map(formatImageUrl) || [],
      };
    }

    const title = String(formData.get('title') || 'New Civic Issue');
    return this.createIssue({
      title,
      description: String(formData.get('description') || ''),
      categoryId: Number(formData.get('categoryId')) || 1,
      latitude: Number(formData.get('latitude')) || 33.5970,
      longitude: Number(formData.get('longitude')) || 73.0479,
      address: String(formData.get('address') || 'Sector 4, Central City'),
      landmark: formData.get('landmark') ? String(formData.get('landmark')) : undefined,
    });
  },

  /**
   * PATCH /api/issues/{id}/status
   */
  async updateStatus(id: string, status: IssueStatus, reason?: string): Promise<void> {
    if (!IS_DEMO_MODE) {
      await apiClient.patch(`/issues/${id}/status`, { status, reason });
      return;
    }
    const issue = MOCK_ISSUES.find((i) => i.id === id);
    if (issue) {
      issue.status = status;
      if (reason) issue.rejectionReason = reason;
    }
  },

  /**
   * POST /api/issues/{id}/assign
   */
  async assignWorker(id: string, workerId: string, workerName: string, priority?: IssuePriority): Promise<void> {
    if (!IS_DEMO_MODE) {
      await apiClient.post(`/issues/${id}/assign`, { workerId, priority });
      return;
    }
    const issue = MOCK_ISSUES.find((i) => i.id === id);
    if (issue) {
      issue.assignedWorkerId = workerId;
      issue.assignedWorkerName = workerName;
      if (priority) issue.priority = priority;
      issue.status = 'Assigned';
    }
  },

  /**
   * POST /api/issues/{id}/evidence (Multipart)
   */
  async submitEvidence(id: string, evidenceData: IssueEvidence | FormData): Promise<void> {
    if (!IS_DEMO_MODE) {
      const isFormData = evidenceData instanceof FormData;
      await apiClient.post(`/issues/${id}/evidence`, evidenceData, {
        headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {},
      });
      return;
    }
    const issue = MOCK_ISSUES.find((i) => i.id === id);
    if (issue && !(evidenceData instanceof FormData)) {
      issue.evidence = evidenceData;
      issue.status = 'Resolved';
    }
  },

  /**
   * POST /api/issues/{id}/upvote
   */
  async upvote(id: string): Promise<number> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.post<{ upvotesCount: number }>(`/issues/${id}/vote`);
      return response.data.upvotesCount;
    }
    const issue = MOCK_ISSUES.find((i) => i.id === id);
    if (issue) {
      if (issue.hasUpvoted) {
        issue.upvotesCount -= 1;
        issue.hasUpvoted = false;
      } else {
        issue.upvotesCount += 1;
        issue.hasUpvoted = true;
      }
      return issue.upvotesCount;
    }
    return 0;
  },
};
