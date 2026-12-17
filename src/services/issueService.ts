import { apiClient } from './api';
import { Issue, IssueStatus, IssuePriority } from '@/types';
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
  async getIssues(params?: { category?: string; status?: IssueStatus; search?: string }): Promise<Issue[]> {
    try {
      const response = await apiClient.get('/issues', { params });
      return response.data;
    } catch {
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
    }
  },

  async getIssueById(id: string): Promise<Issue | undefined> {
    try {
      const response = await apiClient.get(`/issues/${id}`);
      return response.data;
    } catch {
      return MOCK_ISSUES.find((i) => i.id === id || i.trackingNumber === id);
    }
  },

  async createIssue(input: CreateIssueInput): Promise<Issue> {
    try {
      const response = await apiClient.post('/issues', input);
      return response.data;
    } catch {
      const newIssue: Issue = {
        id: `FMA-2026-0${MOCK_ISSUES.length + 1}`,
        trackingNumber: `FMA-2026-0${MOCK_ISSUES.length + 1}`,
        title: input.title,
        description: input.description,
        category: input.category,
        categoryId: input.categoryId,
        status: 'Pending',
        priority: 'Medium',
        latitude: input.latitude,
        longitude: input.longitude,
        address: input.address,
        landmark: input.landmark,
        images: input.images.length ? input.images : ['https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=600'],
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
    }
  },

  async updateStatus(id: string, status: IssueStatus, reason?: string): Promise<void> {
    try {
      await apiClient.patch(`/issues/${id}/status`, { status, reason });
    } catch {
      const issue = MOCK_ISSUES.find((i) => i.id === id);
      if (issue) {
        issue.status = status;
        if (reason) issue.rejectionReason = reason;
      }
    }
  },

  async assignWorker(id: string, workerId: string, workerName: string): Promise<void> {
    try {
      await apiClient.post(`/issues/${id}/assign`, { workerId });
    } catch {
      const issue = MOCK_ISSUES.find((i) => i.id === id);
      if (issue) {
        issue.assignedWorkerId = workerId;
        issue.assignedWorkerName = workerName;
        issue.status = 'Assigned';
      }
    }
  },

  async upvote(id: string): Promise<number> {
    try {
      const response = await apiClient.post(`/issues/${id}/upvote`);
      return response.data.upvotesCount;
    } catch {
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
    }
  },
};
