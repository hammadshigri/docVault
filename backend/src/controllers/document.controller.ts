import { Response, NextFunction } from 'express';
import { documentService } from '../services/document.service';
import { notificationService } from '../services/notification.service';
import { ApiResponse, AuthRequest, DocumentQueryParams } from '../types';
import { BadRequestError } from '../utils/errors';

export const uploadDocument = async (
  req: AuthRequest,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new BadRequestError('User not authenticated', 'NOT_AUTHENTICATED');
    }

    if (!req.file) {
      throw new BadRequestError('No file provided', 'NO_FILE');
    }

    const { name, description, category } = req.body;

    if (!name || !category) {
      throw new BadRequestError('Name and category are required', 'MISSING_FIELDS');
    }

    const document = await documentService.createDocument({
      userId: req.user.userId,
      name,
      description,
      category,
      file: {
        buffer: req.file.buffer,
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
      },
    });

    const notification = await notificationService.createNotification({
      userId: req.user.userId,
      type: 'document_uploaded',
      title: 'Document Uploaded',
      message: `"${document.name}" has been uploaded successfully.`,
      metadata: { documentId: document.id, documentName: document.name },
    });

    const io = req.app.get('io');
    if (io) {
      io.to(`user:${req.user.userId}`).emit('document:uploaded', {
        document,
        message: 'New document uploaded',
      });
      io.to(`user:${req.user.userId}`).emit('notification:new', {
        notification,
      });
    }

    res.status(201).json({
      success: true,
      data: { document },
    });
  } catch (error) {
    next(error);
  }
};

export const getDocuments = async (
  req: AuthRequest,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new BadRequestError('User not authenticated', 'NOT_AUTHENTICATED');
    }

    const params: DocumentQueryParams = {
      page: parseInt(req.query.page as string) || 1,
      limit: parseInt(req.query.limit as string) || 10,
      category: req.query.category as string | undefined,
      search: req.query.search as string | undefined,
      fileType: req.query.fileType as string | undefined,
      dateFrom: req.query.dateFrom as string | undefined,
      dateTo: req.query.dateTo as string | undefined,
      minSize: req.query.minSize ? parseInt(req.query.minSize as string) : undefined,
      maxSize: req.query.maxSize ? parseInt(req.query.maxSize as string) : undefined,
      sortBy: (req.query.sortBy as 'name' | 'createdAt' | 'fileSize') || 'createdAt',
      sortOrder: (req.query.sortOrder as 'asc' | 'desc') || 'desc',
    };

    if (params.limit > 50) params.limit = 50;

    const result = await documentService.getDocuments(req.user.userId, params);

    res.status(200).json({
      success: true,
      data: { documents: result.documents },
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getDocument = async (
  req: AuthRequest,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new BadRequestError('User not authenticated', 'NOT_AUTHENTICATED');
    }

    const { id } = req.params;
    const document = await documentService.getDocumentById(id, req.user.userId, true);

    res.status(200).json({
      success: true,
      data: { document },
    });
  } catch (error) {
    next(error);
  }
};

export const updateDocument = async (
  req: AuthRequest,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new BadRequestError('User not authenticated', 'NOT_AUTHENTICATED');
    }

    const { id } = req.params;
    const { name, description, category } = req.body;

    const document = await documentService.updateDocument(id, req.user.userId, {
      name,
      description,
      category,
    });

    const notification = await notificationService.createNotification({
      userId: req.user.userId,
      type: 'document_updated',
      title: 'Document Updated',
      message: `"${document.name}" has been updated.`,
      metadata: { documentId: document.id, documentName: document.name },
    });

    const io = req.app.get('io');
    if (io) {
      io.to(`user:${req.user.userId}`).emit('document:updated', {
        document,
        message: 'Document updated',
      });
      io.to(`user:${req.user.userId}`).emit('notification:new', {
        notification,
      });
    }

    res.status(200).json({
      success: true,
      data: { document },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteDocument = async (
  req: AuthRequest,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new BadRequestError('User not authenticated', 'NOT_AUTHENTICATED');
    }

    const { id } = req.params;

    const document = await documentService.getDocumentById(id, req.user.userId);
    const documentName = document.name;

    await documentService.deleteDocument(id, req.user.userId);

    const notification = await notificationService.createNotification({
      userId: req.user.userId,
      type: 'document_deleted',
      title: 'Document Deleted',
      message: `"${documentName}" has been deleted.`,
      metadata: { documentId: id, documentName },
    });

    const io = req.app.get('io');
    if (io) {
      io.to(`user:${req.user.userId}`).emit('document:deleted', {
        documentId: id,
        message: 'Document deleted',
      });
      io.to(`user:${req.user.userId}`).emit('notification:new', {
        notification,
      });
    }

    res.status(200).json({
      success: true,
      data: { message: 'Document deleted successfully' },
    });
  } catch (error) {
    next(error);
  }
};

export const getCategories = async (
  _req: AuthRequest,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> => {
  try {
    const categories = await documentService.getCategories();

    res.status(200).json({
      success: true,
      data: { categories },
    });
  } catch (error) {
    next(error);
  }
};

export const getFileTypeStats = async (
  req: AuthRequest,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new BadRequestError('User not authenticated', 'NOT_AUTHENTICATED');
    }

    const stats = await documentService.getFileTypeStats(req.user.userId);

    res.status(200).json({
      success: true,
      data: { stats },
    });
  } catch (error) {
    next(error);
  }
};
