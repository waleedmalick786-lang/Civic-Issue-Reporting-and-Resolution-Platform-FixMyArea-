import { apiClient, IS_DEMO_MODE } from './api';
import { NotificationItem } from '@/types';
import { MOCK_NOTIFICATIONS } from '@/mock-data';

export interface UnreadCountResponse {
  unreadCount: number;
}

export function formatNotificationTimestamp(raw?: string | Date): string {
  const date = raw ? (raw instanceof Date ? raw : new Date(raw)) : new Date();
  if (Number.isNaN(date.getTime())) {
    return typeof raw === 'string' ? raw : '';
  }
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function mapNotificationDto(n: any): NotificationItem {
  return {
    id: n.id,
    title: n.title,
    message: n.message,
    type: n.type === 1 ? 'success' : n.type === 2 ? 'warning' : n.type === 3 ? 'alert' : 'info',
    isRead: n.isRead ?? false,
    createdAt: formatNotificationTimestamp(n.createdAt),
    link: n.targetLink || (n.relatedIssueId ? `/citizen/my-reports/${n.relatedIssueId}` : undefined),
  };
}

export const notificationService = {
  async getNotifications(): Promise<NotificationItem[]> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.get<any[]>('/notifications');
      return response.data.map(mapNotificationDto);
    }

    return MOCK_NOTIFICATIONS;
  },

  async getUnreadCount(): Promise<number> {
    if (!IS_DEMO_MODE) {
      const response = await apiClient.get<UnreadCountResponse>('/notifications/unread-count');
      return response.data.unreadCount;
    }

    return MOCK_NOTIFICATIONS.filter((n) => !n.isRead).length;
  },

  async markAsRead(id: string): Promise<void> {
    if (!IS_DEMO_MODE) {
      await apiClient.put(`/notifications/${id}/read`);
      return;
    }

    const item = MOCK_NOTIFICATIONS.find((n) => n.id === id);
    if (item) item.isRead = true;
  },

  async markAllAsRead(): Promise<void> {
    if (!IS_DEMO_MODE) {
      await apiClient.put('/notifications/read-all');
      return;
    }

    MOCK_NOTIFICATIONS.forEach((n) => (n.isRead = true));
  },
};
