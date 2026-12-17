import { apiClient, IS_DEMO_MODE } from './api';
import { IssueComment } from '@/types';

export interface CreateCommentInput {
  commentText: string;
}

export const commentService = {
  async getComments(issueId: string): Promise<IssueComment[]> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.get<IssueComment[]>(`/issues/${issueId}/comments`);
      return response.data;
    }
    return [];
  },

  async addComment(issueId: string, commentText: string): Promise<IssueComment> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.post<IssueComment>(`/issues/${issueId}/comments`, {
        commentText,
      });
      return response.data;
    }

    throw new Error('Real API required for posting comments.');
  },
};
