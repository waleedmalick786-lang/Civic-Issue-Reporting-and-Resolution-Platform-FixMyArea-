import { apiClient, IS_DEMO_MODE } from './api';
import { Issue, IssueStatus, IssuePriority, IssueEvidence } from '@/types';
import { MOCK_ISSUES } from '@/mock-data';

export interface CreateIssueInput {
  title: string;
  description: string;
  category: string;
  categoryId: string;
  latitude: number;
  longitude: number;
  address: string;
  landmark?: string;
  images: string[];
}

export const issueService = {
  /**
   * GET /api/issues
   */
  async getIssues(params?: { category?: string; status?: IssueStatus; search?: string }): Promise<Issue[]> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.get<Issue[]>('/issues', { params });
      return response.data;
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
      return response.data;
    }
    return MOCK_ISSUES.find((i) => i.id === id || i.trackingNumber === id);
  },

  /**
   * POST /api/issues
   */
  async createIssue(input: CreateIssueInput | FormData): Promise<Issue> {
    if (!IS_DEMO_MODE) {
      const isFormData = input instanceof FormData;
      const response = await apiClient.post<Issue>('/issues', input, {
        headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {},
      });
      return response.data;
    }

    const data = input instanceof FormData ? (Object.fromEntries(input.entries()) as Record<string, unknown>) : input;
    const newIssue: Issue = {
      id: `FMA-2026-0${MOCK_ISSUES.length + 1}`,
      trackingNumber: `FMA-2026-0${MOCK_ISSUES.length + 1}`,
      title: String(data.title || 'New Civic Issue'),
      description: String(data.description || ''),
      category: String(data.category || 'General'),
      categoryId: String(data.categoryId || 'cat-1'),
      status: 'Pending',
      priority: 'Medium',
      latitude: Number(data.latitude) || 33.5970,
      longitude: Number(data.longitude) || 73.0479,
      address: String(data.address || 'Sector 4, Central City'),
      landmark: data.landmark ? String(data.landmark) : undefined,
      images: Array.isArray(data.images) ? (data.images as string[]) : [String(data.images || 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=600')],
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
      const response = await apiClient.post<{ upvotesCount: number }>(`/issues/${id}/upvote`);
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
