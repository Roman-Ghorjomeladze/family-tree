import apiClient from './apiClient';

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message?: string;
  data?: Record<string, unknown>;
  isRead: boolean;
  createdAt: string;
}

export const notificationsApi = {
  list: (page = 1, limit = 20) =>
    apiClient
      .get<{ data: { items: Notification[]; meta: any } }>('/notifications', {
        params: { page, limit },
      })
      .then((r) => r.data.data),

  getUnreadCount: () =>
    apiClient
      .get<{ data: { count: number } }>('/notifications/unread-count')
      .then((r) => r.data.data.count),

  markAsRead: (id: string) =>
    apiClient.patch(`/notifications/${id}/read`),

  markAllAsRead: () =>
    apiClient.patch('/notifications/read-all'),
};
