import { PrismaClient } from '@prisma/client';
import { redisService } from './redis.service';
import { logger } from '../utils/logger';
import { NotFoundError, ForbiddenError } from '../utils/errors';

const prisma = new PrismaClient();

const NOTIFICATION_CACHE_TTL = 300;

export interface CreateNotificationInput {
  userId: string;
  type: 'document_uploaded' | 'document_updated' | 'document_deleted' | 'system';
  title: string;
  message: string;
  metadata?: Record<string, unknown>;
}

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  metadata: Record<string, unknown> | null;
  createdAt: Date;
}

class NotificationService {
  private getListCacheKey(userId: string, page: number, limit: number): string {
    return `notifications:user:${userId}:page:${page}:limit:${limit}`;
  }

  private getUnreadCountCacheKey(userId: string): string {
    return `notifications:user:${userId}:unread`;
  }

  private async invalidateUserCache(userId: string): Promise<void> {
    await redisService.delByPattern(`notifications:user:${userId}:*`);
    logger.debug('Invalidated notification cache', { userId });
  }

  async createNotification(input: CreateNotificationInput): Promise<Notification> {
    const notification = await prisma.notification.create({
      data: {
        userId: input.userId,
        type: input.type,
        title: input.title,
        message: input.message,
        metadata: input.metadata ? JSON.stringify(input.metadata) : null,
      },
    });

    await this.invalidateUserCache(input.userId);

    logger.info('Notification created', { 
      notificationId: notification.id, 
      userId: input.userId,
      type: input.type 
    });

    return {
      ...notification,
      metadata: notification.metadata ? JSON.parse(notification.metadata) : null,
    } as Notification;
  }

  async getNotifications(
    userId: string,
    page: number = 1,
    limit: number = 20
  ): Promise<{ notifications: Notification[]; total: number; unreadCount: number; page: number; totalPages: number }> {
    const skip = (page - 1) * limit;

    const cacheKey = this.getListCacheKey(userId, page, limit);
    const cached = await redisService.get<{
      notifications: Notification[];
      total: number;
      unreadCount: number;
      page: number;
      totalPages: number;
    }>(cacheKey);

    if (cached) {
      logger.debug('Notification list cache hit', { userId, page });
      return cached;
    }

    const [notifications, total, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.notification.count({ where: { userId } }),
      prisma.notification.count({ where: { userId, read: false } }),
    ]);

    const result = {
      notifications: notifications as Notification[],
      total,
      unreadCount,
      page,
      totalPages: Math.ceil(total / limit),
    };

    await redisService.setex(cacheKey, NOTIFICATION_CACHE_TTL, result);

    return result;
  }

  async getUnreadCount(userId: string): Promise<number> {
    const cacheKey = this.getUnreadCountCacheKey(userId);
    const cached = await redisService.get<number>(cacheKey);

    if (cached !== null) {
      return cached;
    }

    const count = await prisma.notification.count({
      where: { userId, read: false },
    });

    await redisService.setex(cacheKey, NOTIFICATION_CACHE_TTL, count);

    return count;
  }

  async markAsRead(notificationId: string, userId: string): Promise<Notification> {
    const notification = await prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new NotFoundError('Notification not found', 'NOTIFICATION_NOT_FOUND');
    }

    if (notification.userId !== userId) {
      throw new ForbiddenError('Access denied', 'ACCESS_DENIED');
    }

    const updated = await prisma.notification.update({
      where: { id: notificationId },
      data: { read: true },
    });

    await this.invalidateUserCache(userId);

    logger.info('Notification marked as read', { notificationId, userId });

    return updated as Notification;
  }

  async markAllAsRead(userId: string): Promise<number> {
    const result = await prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });

    await this.invalidateUserCache(userId);

    logger.info('All notifications marked as read', { userId, count: result.count });

    return result.count;
  }

  async deleteOldNotifications(daysOld: number = 30): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const result = await prisma.notification.deleteMany({
      where: {
        createdAt: { lt: cutoffDate },
        read: true,
      },
    });

    logger.info('Deleted old notifications', { count: result.count, daysOld });

    return result.count;
  }
}

export const notificationService = new NotificationService();
