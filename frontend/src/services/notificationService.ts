import { apiClient } from './api';
import { NotificationItem } from '@/types';
import { MOCK_NOTIFICATIONS } from '@/mock-data';

export const notificationService = {
  async getNotifications(): Promise<NotificationItem[]> {
    try {
      const response = await apiClient.get('/notifications');
      return response.data;
    } catch {
      return MOCK_NOTIFICATIONS;
    }
  },

  async markAsRead(id: string): Promise<void> {
    try {
      await apiClient.patch(`/notifications/${id}/read`);
    } catch {
      const item = MOCK_NOTIFICATIONS.find((n) => n.id === id);
      if (item) item.isRead = true;
    }
  },
};
