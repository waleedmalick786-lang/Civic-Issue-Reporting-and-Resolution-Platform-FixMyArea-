import { apiClient } from './api';
import { IssueStatus } from '@/types';

export type AbuseReportStatus = 'Pending' | 'Reviewed' | 'Dismissed' | 'ActionTaken';

export interface AbuseReportItem {
  id: string;
  issueId: string;
  issueTrackingNumber: string;
  issueTitle: string;
  issueStatus: IssueStatus;
  reportedByUserId: string;
  reportedBy: string;
  reason: string;
  status: AbuseReportStatus;
  createdAt: string;
}

export const abuseReportService = {
  async getAllReports(): Promise<AbuseReportItem[]> {
    const response = await apiClient.get<AbuseReportItem[]>('/abuse-reports');
    return response.data;
  },

  async reportAbuse(issueId: string, reason: string): Promise<AbuseReportItem> {
    const response = await apiClient.post<AbuseReportItem>(`/issues/${issueId}/report-abuse`, { reason });
    return response.data;
  },

  async removeIssue(reportId: string): Promise<AbuseReportItem> {
    const response = await apiClient.post<AbuseReportItem>(`/abuse-reports/${reportId}/remove-issue`);
    return response.data;
  },

  async dismissReport(reportId: string): Promise<AbuseReportItem> {
    const response = await apiClient.post<AbuseReportItem>(`/abuse-reports/${reportId}/dismiss`);
    return response.data;
  },
};
