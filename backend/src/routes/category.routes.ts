import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/category.controller';

const router = Router();

router.get('/', authenticate, getCategories);

router.post('/', authenticate, createCategory);

router.put('/:id', authenticate, updateCategory);

router.delete('/:id', authenticate, deleteCategory);

export default router;
