import api from './api';
import { Category } from '@/types';

export async function getCategories(): Promise<Category[]> {
  const response = await api.get('/categories');
  return response.data.data.categories;
}

export async function createCategory(name: string, color: string): Promise<Category> {
  const response = await api.post('/categories', { name, color });
  return response.data.data;
}

export async function updateCategory(
  id: string,
  data: { name?: string; color?: string }
): Promise<Category> {
  const response = await api.put(`/categories/${id}`, data);
  return response.data.data;
}

export async function deleteCategory(id: string): Promise<void> {
  await api.delete(`/categories/${id}`);
}
