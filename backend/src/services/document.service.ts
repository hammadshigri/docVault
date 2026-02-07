import { PrismaClient, Prisma } from '@prisma/client';
import { s3Service } from './s3.service';
import { redisService } from './redis.service';
import { logger } from '../utils/logger';
import { NotFoundError, ForbiddenError } from '../utils/errors';
import { Document, DocumentQueryParams } from '../types';

const prisma = new PrismaClient();

const DOCUMENT_CACHE_TTL = 600;
const DOCUMENT_LIST_CACHE_TTL = 300;
const CATEGORY_CACHE_TTL = 3600;

export interface CreateDocumentInput {
  userId: string;
  name: string;
  description?: string;
  category: string;
  file: {
    buffer: Buffer;
    originalname: string;
    mimetype: string;
    size: number;
  };
}

export interface UpdateDocumentInput {
  name?: string;
  description?: string;
  category?: string;
}

class DocumentService {
  private getListCacheKey(userId: string, params: DocumentQueryParams): string {
    const { page, limit, category, search, fileType, dateFrom, dateTo, minSize, maxSize, sortBy, sortOrder } = params;
    let key = `documents:user:${userId}:page:${page}:limit:${limit}`;
    if (category) key += `:category:${category}`;
    if (search) key += `:search:${search}`;
    if (fileType) key += `:fileType:${fileType}`;
    if (dateFrom) key += `:from:${dateFrom}`;
    if (dateTo) key += `:to:${dateTo}`;
    if (minSize) key += `:minSize:${minSize}`;
    if (maxSize) key += `:maxSize:${maxSize}`;
    if (sortBy) key += `:sortBy:${sortBy}`;
    if (sortOrder) key += `:sortOrder:${sortOrder}`;
    return key;
  }

  private getDocumentCacheKey(documentId: string): string {
    return `document:${documentId}`;
  }

  private async invalidateUserListCache(userId: string): Promise<void> {
    const pattern = `documents:user:${userId}:*`;
    await redisService.delByPattern(pattern);
    logger.debug('Invalidated document list cache', { userId });
  }

  async createDocument(input: CreateDocumentInput): Promise<Document> {
    const { userId, name, description, category, file } = input;

    const s3Key = s3Service.generateKey(userId, file.originalname);
    const uploadResult = await s3Service.uploadFile(
      file.buffer,
      s3Key,
      file.mimetype
    );

    if (!uploadResult.success) {
      throw new Error(uploadResult.error || 'Failed to upload file to S3');
    }

    const document = await prisma.document.create({
      data: {
        userId,
        name,
        description: description || null,
        category,
        s3Key,
        s3Url: uploadResult.url!,
        fileSize: file.size,
        fileType: file.mimetype,
        version: 1,
      },
    });

    await redisService.setex(
      this.getDocumentCacheKey(document.id),
      DOCUMENT_CACHE_TTL,
      document
    );

    await this.invalidateUserListCache(userId);

    logger.info('Document created', { documentId: document.id, userId });

    return document as Document;
  }

  async getDocuments(
    userId: string,
    params: DocumentQueryParams
  ): Promise<{ documents: (Document & { signedUrl?: string })[]; total: number; page: number; limit: number; totalPages: number }> {
    const { 
      page = 1, 
      limit = 10, 
      category, 
      search, 
      fileType, 
      dateFrom, 
      dateTo, 
      minSize, 
      maxSize,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = params;
    const skip = (page - 1) * limit;

    const cacheKey = this.getListCacheKey(userId, params);
    const cached = await redisService.get<{
      documents: Document[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }>(cacheKey);

    let documents: Document[];
    let total: number;

    if (cached) {
      logger.debug('Document list cache hit', { userId, page });
      documents = cached.documents;
      total = cached.total;
    } else {
      const where: Prisma.DocumentWhereInput = { userId };

      if (category) {
        where.category = category;
      }

      if (search) {
        where.OR = [
          { name: { contains: search } },
          { description: { contains: search } },
        ];
      }

      if (fileType) {
        where.fileType = { startsWith: fileType };
      }

      if (dateFrom || dateTo) {
        where.createdAt = {};
        if (dateFrom) {
          (where.createdAt as Prisma.DateTimeFilter).gte = new Date(dateFrom);
        }
        if (dateTo) {
          (where.createdAt as Prisma.DateTimeFilter).lte = new Date(dateTo);
        }
      }

      if (minSize || maxSize) {
        where.fileSize = {};
        if (minSize) {
          (where.fileSize as Prisma.IntFilter).gte = minSize;
        }
        if (maxSize) {
          (where.fileSize as Prisma.IntFilter).lte = maxSize;
        }
      }

      const orderBy: Prisma.DocumentOrderByWithRelationInput = {};
      orderBy[sortBy] = sortOrder;

      const [dbDocuments, dbTotal] = await Promise.all([
        prisma.document.findMany({
          where,
          orderBy,
          skip,
          take: limit,
        }),
        prisma.document.count({ where }),
      ]);

      documents = dbDocuments as Document[];
      total = dbTotal;

      await redisService.setex(cacheKey, DOCUMENT_LIST_CACHE_TTL, {
        documents,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      });
    }

    const documentsWithUrls = await Promise.all(
      documents.map(async (doc) => {
        const signedUrl = await s3Service.getPresignedUrl(doc.s3Key, 3600);
        return { ...doc, signedUrl: signedUrl || undefined };
      })
    );

    return {
      documents: documentsWithUrls,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getDocumentById(documentId: string, userId: string, withSignedUrl: boolean = false): Promise<Document & { signedUrl?: string }> {
    const cacheKey = this.getDocumentCacheKey(documentId);
    const cached = await redisService.get<Document>(cacheKey);

    let document: Document;

    if (cached) {
      if (cached.userId !== userId) {
        throw new ForbiddenError('You do not have access to this document', 'ACCESS_DENIED');
      }
      logger.debug('Document cache hit', { documentId });
      document = cached;
    } else {
      const dbDocument = await prisma.document.findUnique({
        where: { id: documentId },
      });

      if (!dbDocument) {
        throw new NotFoundError('Document not found', 'DOCUMENT_NOT_FOUND');
      }

      if (dbDocument.userId !== userId) {
        throw new ForbiddenError('You do not have access to this document', 'ACCESS_DENIED');
      }

      await redisService.setex(cacheKey, DOCUMENT_CACHE_TTL, dbDocument);
      document = dbDocument as Document;
    }

    if (withSignedUrl) {
      const signedUrl = await s3Service.getPresignedUrl(document.s3Key, 3600);
      return { ...document, signedUrl: signedUrl || undefined };
    }

    return document;
  }

  async updateDocument(
    documentId: string,
    userId: string,
    input: UpdateDocumentInput
  ): Promise<Document> {
    const existing = await this.getDocumentById(documentId, userId);

    const document = await prisma.document.update({
      where: { id: documentId },
      data: {
        ...(input.name && { name: input.name }),
        ...(input.description !== undefined && { description: input.description }),
        ...(input.category && { category: input.category }),
      },
    });

    await redisService.del(this.getDocumentCacheKey(documentId));
    await this.invalidateUserListCache(userId);

    await redisService.setex(
      this.getDocumentCacheKey(documentId),
      DOCUMENT_CACHE_TTL,
      document
    );

    logger.info('Document updated', { documentId, userId });

    return document as Document;
  }

  async deleteDocument(documentId: string, userId: string): Promise<void> {
    const document = await this.getDocumentById(documentId, userId);

    const deleteResult = await s3Service.deleteFile(document.s3Key);
    if (!deleteResult.success) {
      logger.warn('Failed to delete file from S3', {
        documentId,
        s3Key: document.s3Key,
        error: deleteResult.error,
      });
    }

    await prisma.document.delete({
      where: { id: documentId },
    });

    await redisService.del(this.getDocumentCacheKey(documentId));
    await this.invalidateUserListCache(userId);

    logger.info('Document deleted', { documentId, userId });
  }

  async getCategories(): Promise<{ id: string; name: string; color: string }[]> {
    const cacheKey = 'categories';
    
    const cached = await redisService.get<{ id: string; name: string; color: string }[]>(cacheKey);
    if (cached) {
      logger.debug('Categories cache hit');
      return cached;
    }

    const categories = await prisma.category.findMany({
      select: {
        id: true,
        name: true,
        color: true,
      },
      orderBy: { name: 'asc' },
    });

    await redisService.setex(cacheKey, CATEGORY_CACHE_TTL, categories);

    return categories;
  }

  async getFileTypeStats(userId: string): Promise<{ fileType: string; count: number }[]> {
    const documents = await prisma.document.groupBy({
      by: ['fileType'],
      where: { userId },
      _count: { fileType: true },
    });

    return documents.map((d) => ({
      fileType: d.fileType,
      count: d._count.fileType,
    }));
  }
}

export const documentService = new DocumentService();
