import api from './api';
import { Notification, ApiResponse } from '@/types';

interface NotificationsResponse {
  notifications: Notification[];
  unreadCount: number;
}

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export async function getNotifications(page: number = 1, limit: number = 20): Promise<{
  notifications: Notification[];
  unreadCount: number;
  pagination: PaginationMeta;
}> {
  const response = await api.get<ApiResponse<NotificationsResponse>>('/notifications', {
    params: { page, limit },
  });

  if (!response.data.success || !response.data.data) {
    throw new Error('Failed to fetch notifications');
  }

  return {
    notifications: response.data.data.notifications,
    unreadCount: response.data.data.unreadCount,
    pagination: response.data.pagination!,
  };
}

export async function getUnreadCount(): Promise<number> {
  const response = await api.get<ApiResponse<{ unreadCount: number }>>('/notifications/unread-count');

  if (!response.data.success || !response.data.data) {
    throw new Error('Failed to fetch unread count');
  }

  return response.data.data.unreadCount;
}

export async function markAsRead(notificationId: string): Promise<Notification> {
  const response = await api.put<ApiResponse<{ notification: Notification }>>(
    `/notifications/${notificationId}/read`
  );

  if (!response.data.success || !response.data.data) {
    throw new Error('Failed to mark notification as read');
  }

  return response.data.data.notification;
}

export async function markAllAsRead(): Promise<number> {
  const response = await api.put<ApiResponse<{ count: number }>>('/notifications/read-all');

  if (!response.data.success || !response.data.data) {
    throw new Error('Failed to mark all notifications as read');
  }

  return response.data.data.count;
}
