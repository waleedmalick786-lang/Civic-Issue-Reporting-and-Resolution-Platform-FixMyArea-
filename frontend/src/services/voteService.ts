import { apiClient, IS_DEMO_MODE } from './api';

export interface VoteResult {
  upvotesCount: number;
  hasUpvoted: boolean;
}

export const voteService = {
  async addVote(issueId: string): Promise<VoteResult> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.post<VoteResult>(`/issues/${issueId}/vote`);
      return response.data;
    }
    throw new Error('Real API required for voting.');
  },

  async removeVote(issueId: string): Promise<VoteResult> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.delete<VoteResult>(`/issues/${issueId}/vote`);
      return response.data;
    }
    throw new Error('Real API required for removing votes.');
  },
};
