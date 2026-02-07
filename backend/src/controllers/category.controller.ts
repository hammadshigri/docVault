import { Request, Response, NextFunction } from 'express';
import { categoryService } from '../services/category.service';
import { AuthRequest } from '../types';
import { BadRequestError } from '../utils/errors';

export const getCategories = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const categories = await categoryService.getCategories();

    res.json({
      success: true,
      data: { categories },
    });
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, color } = req.body;
    const userRole = (req as AuthRequest).user?.role || 'user';

    if (!name || !color) {
      throw new BadRequestError('Name and color are required', 'MISSING_FIELDS');
    }

    const category = await categoryService.createCategory({ name, color }, userRole);

    res.status(201).json({
      success: true,
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, color } = req.body;
    const userRole = (req as AuthRequest).user?.role || 'user';

    const category = await categoryService.updateCategory(id, { name, color }, userRole);

    res.json({
      success: true,
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const userRole = (req as AuthRequest).user?.role || 'user';

    await categoryService.deleteCategory(id, userRole);

    res.json({
      success: true,
      message: 'Category deleted',
    });
  } catch (error) {
    next(error);
  }
};
