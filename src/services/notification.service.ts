import { API } from '@/api/axios';

export const notificationService = {
  list: (params?: { category?: string; unreadOnly?: boolean; limit?: number }) =>
    API.get('/notifications', { params }),
  unreadCount: () => API.get('/notifications/unread-count'),
  markRead: (id: string) => API.patch(`/notifications/${id}/read`),
  markAllRead: () => API.patch('/notifications/read-all'),
};
