export type UserRole = 'Citizen' | 'SuperAdmin' | 'DepartmentOfficer' | 'FieldWorker';

export type IssueStatus = 'Pending' | 'UnderReview' | 'Assigned' | 'InProgress' | 'Resolved' | 'Rejected';

export type IssuePriority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  departmentId?: string;
  departmentName?: string;
  createdAt: string;
}

export interface IssueCategory {
  id: string | number;
  name: string;
  description: string;
  iconName: string;
  color: string;
  isActive?: boolean;
  activeIssuesCount?: number;
}

export interface IssueComment {
  id: string;
  issueId: string;
  authorName: string;
  authorRole: UserRole;
  authorAvatar?: string;
  comment: string;
  createdAt: string;
}

export interface IssueTimelineEvent {
  id: string;
  title: string;
  description: string;
  status: IssueStatus;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
}

export interface IssueEvidence {
  beforeImageUrl?: string;
  afterImageUrl?: string;
  notes?: string;
  uploadedAt?: string;
  uploadedBy?: string;
}

export interface Issue {
  id: string;
  trackingNumber: string;
  title: string;
  description: string;
  category: string;
  categoryId: string;
  status: IssueStatus;
  priority: IssuePriority;
  latitude: number;
  longitude: number;
  address: string;
  landmark?: string;
  images: string[];
  citizenId: string;
  citizenName: string;
  citizenEmail: string;
  departmentId?: string;
  departmentName?: string;
  assignedWorkerId?: string;
  assignedWorkerName?: string;
  upvotesCount: number;
  hasUpvoted?: boolean;
  feedbackRating?: number | null;
  rejectionReason?: string;
  evidence?: IssueEvidence;
  timeline: IssueTimelineEvent[];
  comments: IssueComment[];
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  headName: string;
  email: string;
  phone: string;
  activeOfficersCount: number;
  activeWorkersCount: number;
  activeIssuesCount: number;
  resolvedIssuesCount: number;
}

export interface FieldWorker {
  id: string;
  name: string;
  email: string;
  phone: string;
  departmentId: string;
  departmentName: string;
  activeTasksCount: number;
  completedTasksCount: number;
  status: 'Available' | 'OnTask' | 'OffDuty';
  avatar?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'alert';
  isRead: boolean;
  createdAt: string;
  link?: string;
}

export interface AbuseReport {
  id: string;
  issueId: string;
  issueTitle: string;
  reportedBy: string;
  reason: string;
  status: 'Pending' | 'Reviewed' | 'Dismissed' | 'ActionTaken';
  createdAt: string;
}

export interface CitizenFeedback {
  id: string;
  citizenName: string;
  rating: number;
  category: string;
  feedbackText: string;
  createdAt: string;
}

export interface SystemMetrics {
  totalCitizens: number;
  totalComplaints: number;
  pendingComplaints: number;
  inProgressComplaints: number;
  resolvedComplaints: number;
  rejectedComplaints: number;
  activeDepartments: number;
  totalOfficers: number;
  totalWorkers: number;
  averageResolutionDays: number;
}
