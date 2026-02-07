import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { s3Service } from './s3.service';
import { redisService } from './redis.service';
import { logger } from '../utils/logger';
import { NotFoundError, ForbiddenError, BadRequestError } from '../utils/errors';

const prisma = new PrismaClient();

const SHARE_LINK_CACHE_TTL = 3600;

export interface CreateShareLinkInput {
  documentId: string;
  userId: string;
  expiresInHours?: number;
  maxAccess?: number;
}

export interface ShareLinkResponse {
  id: string;
  token: string;
  documentId: string;
  expiresAt: Date | null;
  maxAccess: number | null;
  accessCount: number;
  shareUrl: string;
  createdAt: Date;
}

class ShareService {
  async createShareLink(input: CreateShareLinkInput): Promise<ShareLinkResponse> {
    const { documentId, userId, expiresInHours, maxAccess } = input;

    const document = await prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      throw new NotFoundError('Document not found', 'DOCUMENT_NOT_FOUND');
    }

    if (document.userId !== userId) {
      throw new ForbiddenError('You can only share your own documents', 'ACCESS_DENIED');
    }

    const token = uuidv4();
    const expiresAt = expiresInHours 
      ? new Date(Date.now() + expiresInHours * 60 * 60 * 1000) 
      : null;

    const shareLink = await prisma.shareLink.create({
      data: {
        documentId,
        token,
        expiresAt,
        maxAccess: maxAccess || null,
      },
    });

    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const shareUrl = `${baseUrl}/shared/${token}`;

    logger.info('Share link created', { documentId, token });

    return {
      id: shareLink.id,
      token: shareLink.token,
      documentId: shareLink.documentId,
      expiresAt: shareLink.expiresAt,
      maxAccess: shareLink.maxAccess,
      accessCount: shareLink.accessCount,
      shareUrl,
      createdAt: shareLink.createdAt,
    };
  }

  async getShareLinksByDocument(documentId: string, userId: string): Promise<ShareLinkResponse[]> {
    const document = await prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      throw new NotFoundError('Document not found', 'DOCUMENT_NOT_FOUND');
    }

    if (document.userId !== userId) {
      throw new ForbiddenError('Access denied', 'ACCESS_DENIED');
    }

    const links = await prisma.shareLink.findMany({
      where: { documentId },
      orderBy: { createdAt: 'desc' },
    });

    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

    return links.map((link) => ({
      id: link.id,
      token: link.token,
      documentId: link.documentId,
      expiresAt: link.expiresAt,
      maxAccess: link.maxAccess,
      accessCount: link.accessCount,
      shareUrl: `${baseUrl}/shared/${link.token}`,
      createdAt: link.createdAt,
    }));
  }

  async accessSharedDocument(token: string): Promise<{
    document: {
      id: string;
      name: string;
      description: string | null;
      category: string;
      fileSize: number;
      fileType: string;
      createdAt: Date;
    };
    signedUrl: string;
  }> {
    const cacheKey = `share:${token}`;
    const cached = await redisService.get<{
      documentId: string;
      s3Key: string;
    }>(cacheKey);

    let shareLink;
    let document;

    if (cached) {
      document = await prisma.document.findUnique({
        where: { id: cached.documentId },
        select: {
          id: true,
          name: true,
          description: true,
          category: true,
          fileSize: true,
          fileType: true,
          s3Key: true,
          createdAt: true,
        },
      });

      if (!document) {
        await redisService.del(cacheKey);
        throw new NotFoundError('Document not found', 'DOCUMENT_NOT_FOUND');
      }

      shareLink = await prisma.shareLink.findUnique({
        where: { token },
      });
    } else {
      shareLink = await prisma.shareLink.findUnique({
        where: { token },
        include: {
          document: {
            select: {
              id: true,
              name: true,
              description: true,
              category: true,
              fileSize: true,
              fileType: true,
              s3Key: true,
              createdAt: true,
            },
          },
        },
      });

      if (!shareLink) {
        throw new NotFoundError('Share link not found or has been revoked', 'SHARE_LINK_NOT_FOUND');
      }

      document = shareLink.document;

      await redisService.setex(cacheKey, SHARE_LINK_CACHE_TTL, {
        documentId: document.id,
        s3Key: document.s3Key,
      });
    }

    if (!shareLink) {
      throw new NotFoundError('Share link not found', 'SHARE_LINK_NOT_FOUND');
    }

    if (shareLink.expiresAt && new Date() > shareLink.expiresAt) {
      throw new BadRequestError('This share link has expired', 'SHARE_LINK_EXPIRED');
    }

    if (shareLink.maxAccess && shareLink.accessCount >= shareLink.maxAccess) {
      throw new BadRequestError('This share link has reached its maximum access count', 'SHARE_LINK_MAX_ACCESS');
    }

    await prisma.shareLink.update({
      where: { id: shareLink.id },
      data: { accessCount: { increment: 1 } },
    });

    const signedUrl = await s3Service.getPresignedUrl(document!.s3Key, 3600);

    if (!signedUrl) {
      throw new Error('Failed to generate access URL');
    }

    logger.info('Shared document accessed', { token, documentId: document!.id });

    return {
      document: {
        id: document!.id,
        name: document!.name,
        description: document!.description,
        category: document!.category,
        fileSize: document!.fileSize,
        fileType: document!.fileType,
        createdAt: document!.createdAt,
      },
      signedUrl,
    };
  }

  async deleteShareLink(linkId: string, userId: string): Promise<void> {
    const shareLink = await prisma.shareLink.findUnique({
      where: { id: linkId },
      include: { document: true },
    });

    if (!shareLink) {
      throw new NotFoundError('Share link not found', 'SHARE_LINK_NOT_FOUND');
    }

    if (shareLink.document.userId !== userId) {
      throw new ForbiddenError('Access denied', 'ACCESS_DENIED');
    }

    await prisma.shareLink.delete({
      where: { id: linkId },
    });

    await redisService.del(`share:${shareLink.token}`);

    logger.info('Share link deleted', { linkId });
  }
}

export const shareService = new ShareService();
