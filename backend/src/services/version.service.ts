import { PrismaClient } from '@prisma/client';
import { s3Service } from './s3.service';
import { redisService } from './redis.service';
import { logger } from '../utils/logger';
import { NotFoundError, ForbiddenError } from '../utils/errors';

const prisma = new PrismaClient();

export interface VersionInfo {
  id: string;
  documentId: string;
  version: number;
  fileSize: number;
  fileType: string;
  createdAt: Date;
  signedUrl?: string;
}

class VersionService {
  async createVersion(
    documentId: string,
    userId: string,
    file: { buffer: Buffer; originalname: string; mimetype: string; size: number }
  ): Promise<{ document: any; version: VersionInfo }> {
    const document = await prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      throw new NotFoundError('Document not found', 'DOCUMENT_NOT_FOUND');
    }

    if (document.userId !== userId) {
      throw new ForbiddenError('Access denied', 'ACCESS_DENIED');
    }

    await prisma.documentVersion.create({
      data: {
        documentId: document.id,
        version: document.version,
        s3Key: document.s3Key,
        s3Url: document.s3Url,
        fileSize: document.fileSize,
        fileType: document.fileType,
      },
    });

    const newVersion = document.version + 1;
    const s3Key = s3Service.generateKey(userId, `v${newVersion}_${file.originalname}`);
    
    const uploadResult = await s3Service.uploadFile(file.buffer, s3Key, file.mimetype);

    if (!uploadResult.success) {
      throw new Error(uploadResult.error || 'Failed to upload file');
    }

    const updatedDocument = await prisma.document.update({
      where: { id: documentId },
      data: {
        s3Key,
        s3Url: uploadResult.url!,
        fileSize: file.size,
        fileType: file.mimetype,
        version: newVersion,
      },
    });

    await redisService.del(`document:${documentId}`);
    await redisService.delByPattern(`documents:user:${userId}:*`);

    logger.info('Document version created', { documentId, version: newVersion });

    return {
      document: updatedDocument,
      version: {
        id: documentId,
        documentId,
        version: newVersion,
        fileSize: file.size,
        fileType: file.mimetype,
        createdAt: new Date(),
      },
    };
  }

  async getVersions(documentId: string, userId: string): Promise<VersionInfo[]> {
    const document = await prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      throw new NotFoundError('Document not found', 'DOCUMENT_NOT_FOUND');
    }

    if (document.userId !== userId) {
      throw new ForbiddenError('Access denied', 'ACCESS_DENIED');
    }

    const versions = await prisma.documentVersion.findMany({
      where: { documentId },
      orderBy: { version: 'desc' },
    });

    const currentVersion: VersionInfo = {
      id: document.id,
      documentId: document.id,
      version: document.version,
      fileSize: document.fileSize,
      fileType: document.fileType,
      createdAt: document.updatedAt,
    };

    const previousVersions: VersionInfo[] = versions.map((v) => ({
      id: v.id,
      documentId: v.documentId,
      version: v.version,
      fileSize: v.fileSize,
      fileType: v.fileType,
      createdAt: v.createdAt,
    }));

    return [currentVersion, ...previousVersions];
  }

  async getVersionFile(documentId: string, version: number, userId: string): Promise<string> {
    const document = await prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      throw new NotFoundError('Document not found', 'DOCUMENT_NOT_FOUND');
    }

    if (document.userId !== userId) {
      throw new ForbiddenError('Access denied', 'ACCESS_DENIED');
    }

    if (version === document.version) {
      const signedUrl = await s3Service.getPresignedUrl(document.s3Key, 3600);
      if (!signedUrl) throw new Error('Failed to generate URL');
      return signedUrl;
    }

    const versionRecord = await prisma.documentVersion.findFirst({
      where: { documentId, version },
    });

    if (!versionRecord) {
      throw new NotFoundError('Version not found', 'VERSION_NOT_FOUND');
    }

    const signedUrl = await s3Service.getPresignedUrl(versionRecord.s3Key, 3600);
    if (!signedUrl) throw new Error('Failed to generate URL');

    return signedUrl;
  }

  async restoreVersion(documentId: string, version: number, userId: string): Promise<any> {
    const document = await prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      throw new NotFoundError('Document not found', 'DOCUMENT_NOT_FOUND');
    }

    if (document.userId !== userId) {
      throw new ForbiddenError('Access denied', 'ACCESS_DENIED');
    }

    if (version === document.version) {
      return document;
    }

    const versionRecord = await prisma.documentVersion.findFirst({
      where: { documentId, version },
    });

    if (!versionRecord) {
      throw new NotFoundError('Version not found', 'VERSION_NOT_FOUND');
    }

    await prisma.documentVersion.create({
      data: {
        documentId: document.id,
        version: document.version,
        s3Key: document.s3Key,
        s3Url: document.s3Url,
        fileSize: document.fileSize,
        fileType: document.fileType,
      },
    });

    const newVersion = document.version + 1;
    
    const updatedDocument = await prisma.document.update({
      where: { id: documentId },
      data: {
        s3Key: versionRecord.s3Key,
        s3Url: versionRecord.s3Url,
        fileSize: versionRecord.fileSize,
        fileType: versionRecord.fileType,
        version: newVersion,
      },
    });

    await redisService.del(`document:${documentId}`);
    await redisService.delByPattern(`documents:user:${userId}:*`);

    logger.info('Document version restored', { documentId, restoredFrom: version, newVersion });

    return updatedDocument;
  }
}

export const versionService = new VersionService();
