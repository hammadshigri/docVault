import { Request, Response, NextFunction } from 'express';
import { shareService } from '../services/share.service';
import { AuthRequest } from '../types';
import { BadRequestError } from '../utils/errors';

export const createShareLink = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { documentId, expiresInHours, maxAccess } = req.body;
    const userId = (req as AuthRequest).user!.userId;

    if (!documentId) {
      throw new BadRequestError('Document ID is required', 'MISSING_DOCUMENT_ID');
    }

    const shareLink = await shareService.createShareLink({
      documentId,
      userId,
      expiresInHours: expiresInHours ? parseInt(expiresInHours) : undefined,
      maxAccess: maxAccess ? parseInt(maxAccess) : undefined,
    });

    res.status(201).json({
      success: true,
      data: shareLink,
    });
  } catch (error) {
    next(error);
  }
};

export const getShareLinks = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { documentId } = req.params;
    const userId = (req as AuthRequest).user!.userId;

    const links = await shareService.getShareLinksByDocument(documentId, userId);

    res.json({
      success: true,
      data: links,
    });
  } catch (error) {
    next(error);
  }
};

export const accessSharedDocument = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { token } = req.params;

    const result = await shareService.accessSharedDocument(token);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteShareLink = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { linkId } = req.params;
    const userId = (req as AuthRequest).user!.userId;

    await shareService.deleteShareLink(linkId, userId);

    res.json({
      success: true,
      message: 'Share link deleted',
    });
  } catch (error) {
    next(error);
  }
};
