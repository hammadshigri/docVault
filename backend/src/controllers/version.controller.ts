import { Request, Response, NextFunction } from 'express';
import { versionService } from '../services/version.service';
import { AuthRequest } from '../types';
import { BadRequestError } from '../utils/errors';

export const uploadNewVersion = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { documentId } = req.params;
    const userId = (req as AuthRequest).user!.userId;
    const file = req.file;

    if (!file) {
      throw new BadRequestError('File is required', 'MISSING_FILE');
    }

    const result = await versionService.createVersion(documentId, userId, {
      buffer: file.buffer,
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
    });

    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getVersions = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { documentId } = req.params;
    const userId = (req as AuthRequest).user!.userId;

    const versions = await versionService.getVersions(documentId, userId);

    res.json({
      success: true,
      data: versions,
    });
  } catch (error) {
    next(error);
  }
};

export const getVersionFile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { documentId, version } = req.params;
    const userId = (req as AuthRequest).user!.userId;

    const signedUrl = await versionService.getVersionFile(
      documentId,
      parseInt(version),
      userId
    );

    res.json({
      success: true,
      data: { signedUrl },
    });
  } catch (error) {
    next(error);
  }
};

export const restoreVersion = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { documentId, version } = req.params;
    const userId = (req as AuthRequest).user!.userId;

    const document = await versionService.restoreVersion(
      documentId,
      parseInt(version),
      userId
    );

    res.json({
      success: true,
      data: document,
    });
  } catch (error) {
    next(error);
  }
};
