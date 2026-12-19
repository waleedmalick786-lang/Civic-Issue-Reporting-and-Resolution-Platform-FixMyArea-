import { apiClient } from './api';
import { Issue } from '@/types';

export interface CitizenDashboardData {
  totalReports: number;
  pendingReports: number;
  inProgressReports: number;
  resolvedReports: number;
  recentIssues: Issue[];
}

export interface OfficerDashboardData {
  totalDepartmentIssues: number;
  incomingIssues: number;
  pendingIssues: number;
  inProgressIssues: number;
  resolvedIssues: number;
  assignedTasks: number;
  activeWorkers: number;
  averageResolutionDays?: number | null;
  slaCompliancePercentage?: number;
  monthlyIssueTrends?: MonthlyTrend[];
  recentDepartmentIssues: Issue[];
}

export interface WorkerDashboardData {
  totalAssignedTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  completedTasks: number;
  recentAssignedTasks: Issue[];
}

export interface CategoryStat {
  categoryName: string;
  issueCount: number;
}

export interface MonthlyTrend {
  month: string;
  year: number;
  reported: number;
  resolved: number;
}

export interface AdminDashboardData {
  totalCitizens: number;
  totalDepartmentOfficers: number;
  totalFieldWorkers: number;
  totalDepartments: number;
  totalIssues: number;
  pendingIssues: number;
  inProgressIssues: number;
  resolvedIssues: number;
  rejectedIssues: number;
  categoryBreakdown: CategoryStat[];
  statusDistribution: CategoryStat[];
  monthlyIssueTrends: MonthlyTrend[];
}

export const dashboardService = {
  async getCitizenDashboard(): Promise<CitizenDashboardData> {
    const response = await apiClient.get<CitizenDashboardData>('/dashboard/citizen');
    return response.data;
  },

  async getOfficerDashboard(): Promise<OfficerDashboardData> {
    const response = await apiClient.get<OfficerDashboardData>('/dashboard/officer');
    return response.data;
  },

  async getWorkerDashboard(): Promise<WorkerDashboardData> {
    const response = await apiClient.get<WorkerDashboardData>('/dashboard/worker');
    return response.data;
  },

  async getAdminDashboard(): Promise<AdminDashboardData> {
    const response = await apiClient.get<AdminDashboardData>('/dashboard/admin');
    return response.data;
  },
};
