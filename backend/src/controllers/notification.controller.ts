import { Response, NextFunction } from 'express';
import { notificationService } from '../services/notification.service';
import { ApiResponse, AuthRequest } from '../types';
import { BadRequestError } from '../utils/errors';

export const getNotifications = async (
  req: AuthRequest,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new BadRequestError('User not authenticated', 'NOT_AUTHENTICATED');
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const finalLimit = Math.min(limit, 50);

    const result = await notificationService.getNotifications(
      req.user.userId,
      page,
      finalLimit
    );

    res.status(200).json({
      success: true,
      data: {
        notifications: result.notifications,
        unreadCount: result.unreadCount,
      },
      pagination: {
        page: result.page,
        limit: finalLimit,
        total: result.total,
        totalPages: result.totalPages,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getUnreadCount = async (
  req: AuthRequest,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new BadRequestError('User not authenticated', 'NOT_AUTHENTICATED');
    }

    const count = await notificationService.getUnreadCount(req.user.userId);

    res.status(200).json({
      success: true,
      data: { unreadCount: count },
    });
  } catch (error) {
    next(error);
  }
};

export const markAsRead = async (
  req: AuthRequest,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new BadRequestError('User not authenticated', 'NOT_AUTHENTICATED');
    }

    const { id } = req.params;

    const notification = await notificationService.markAsRead(id, req.user.userId);

    res.status(200).json({
      success: true,
      data: { notification },
    });
  } catch (error) {
    next(error);
  }
};

export const markAllAsRead = async (
  req: AuthRequest,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new BadRequestError('User not authenticated', 'NOT_AUTHENTICATED');
    }

    const count = await notificationService.markAllAsRead(req.user.userId);

    res.status(200).json({
      success: true,
      data: { 
        message: 'All notifications marked as read',
        count 
      },
    });
  } catch (error) {
    next(error);
  }
};
