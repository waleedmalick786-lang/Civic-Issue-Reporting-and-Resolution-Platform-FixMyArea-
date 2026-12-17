import { apiClient, IS_DEMO_MODE } from './api';
import { CitizenFeedback } from '@/types';

export interface SubmitFeedbackInput {
  rating: number;
  category: string;
  feedbackText: string;
}

export const feedbackService = {
  async submitFeedback(issueId: string, input: SubmitFeedbackInput): Promise<CitizenFeedback> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.post<CitizenFeedback>(`/issues/${issueId}/feedback`, input);
      return response.data;
    }
    throw new Error('Real API required for submitting feedback.');
  },

  async getIssueFeedback(issueId: string): Promise<CitizenFeedback | null> {
    if (!IS_DEMO_MODE) {
      try {
        const response = await apiClient.get<CitizenFeedback>(`/issues/${issueId}/feedback`);
        return response.data;
      } catch {
        return null;
      }
    }
    return null;
  },

  async getAllFeedback(): Promise<CitizenFeedback[]> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.get<CitizenFeedback[]>('/feedback');
      return response.data;
    }
    return [];
  },
};
