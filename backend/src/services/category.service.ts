import { PrismaClient } from '@prisma/client';
import { redisService } from './redis.service';
import { logger } from '../utils/logger';
import { NotFoundError, ConflictError, ForbiddenError } from '../utils/errors';

const prisma = new PrismaClient();

const CATEGORY_CACHE_TTL = 3600;

export interface CategoryInput {
  name: string;
  color: string;
}

class CategoryService {
  private async invalidateCategoryCache(): Promise<void> {
    await redisService.del('categories');
    logger.debug('Category cache invalidated');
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

  async createCategory(input: CategoryInput, userRole: string): Promise<{ id: string; name: string; color: string }> {
    if (userRole !== 'admin') {
      throw new ForbiddenError('Only admins can create categories', 'ADMIN_REQUIRED');
    }

    const existing = await prisma.category.findUnique({
      where: { name: input.name },
    });

    if (existing) {
      throw new ConflictError('Category already exists', 'CATEGORY_EXISTS');
    }

    const category = await prisma.category.create({
      data: {
        name: input.name,
        color: input.color,
      },
      select: {
        id: true,
        name: true,
        color: true,
      },
    });

    await this.invalidateCategoryCache();

    logger.info('Category created', { categoryId: category.id, name: category.name });

    return category;
  }

  async updateCategory(
    categoryId: string,
    input: Partial<CategoryInput>,
    userRole: string
  ): Promise<{ id: string; name: string; color: string }> {
    if (userRole !== 'admin') {
      throw new ForbiddenError('Only admins can update categories', 'ADMIN_REQUIRED');
    }

    const existing = await prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!existing) {
      throw new NotFoundError('Category not found', 'CATEGORY_NOT_FOUND');
    }

    if (input.name && input.name !== existing.name) {
      const nameExists = await prisma.category.findUnique({
        where: { name: input.name },
      });
      if (nameExists) {
        throw new ConflictError('Category name already exists', 'CATEGORY_EXISTS');
      }
    }

    const category = await prisma.category.update({
      where: { id: categoryId },
      data: {
        ...(input.name && { name: input.name }),
        ...(input.color && { color: input.color }),
      },
      select: {
        id: true,
        name: true,
        color: true,
      },
    });

    await this.invalidateCategoryCache();

    logger.info('Category updated', { categoryId });

    return category;
  }

  async deleteCategory(categoryId: string, userRole: string): Promise<void> {
    if (userRole !== 'admin') {
      throw new ForbiddenError('Only admins can delete categories', 'ADMIN_REQUIRED');
    }

    const existing = await prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!existing) {
      throw new NotFoundError('Category not found', 'CATEGORY_NOT_FOUND');
    }

    const documentsCount = await prisma.document.count({
      where: { category: existing.name },
    });

    if (documentsCount > 0) {
      throw new ConflictError(
        `Cannot delete category with ${documentsCount} document(s). Reassign documents first.`,
        'CATEGORY_IN_USE'
      );
    }

    await prisma.category.delete({
      where: { id: categoryId },
    });

    await this.invalidateCategoryCache();

    logger.info('Category deleted', { categoryId });
  }
}

export const categoryService = new CategoryService();
