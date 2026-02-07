import { Request, Response, NextFunction } from 'express';
import { authService, RegisterInput, LoginInput } from '../services/auth.service';
import { ApiResponse, AuthRequest } from '../types';
import { BadRequestError } from '../utils/errors';

export const register = async (
  req: Request<object, ApiResponse, RegisterInput>,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      throw new BadRequestError('Email, password, and name are required', 'MISSING_FIELDS');
    }

    const result = await authService.register({ email, password, name });

    res.status(201).json({
      success: true,
      data: {
        user: result.user,
        token: result.token,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (
  req: Request<object, ApiResponse, LoginInput>,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new BadRequestError('Email and password are required', 'MISSING_FIELDS');
    }

    const result = await authService.login({ email, password });

    res.status(200).json({
      success: true,
      data: {
        user: result.user,
        token: result.token,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (
  req: AuthRequest,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new BadRequestError('User not authenticated', 'NOT_AUTHENTICATED');
    }

    const user = await authService.getUserById(req.user.userId);

    if (!user) {
      throw new BadRequestError('User not found', 'USER_NOT_FOUND');
    }

    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};
