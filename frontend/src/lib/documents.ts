import api from './api';
import { ApiResponse, Document, Category } from '@/types';

export async function getDocuments(params?: {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
  fileType?: string;
  startDate?: string;
  endDate?: string;
  minSize?: number;
  maxSize?: number;
  sortBy?: string;
  sortOrder?: string;
}): Promise<{
  documents: Document[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.append('page', params.page.toString());
  if (params?.limit) searchParams.append('limit', params.limit.toString());
  if (params?.category) searchParams.append('category', params.category);
  if (params?.search) searchParams.append('search', params.search);
  if (params?.fileType) searchParams.append('fileType', params.fileType);
  if (params?.startDate) searchParams.append('dateFrom', params.startDate);
  if (params?.endDate) searchParams.append('dateTo', params.endDate);
  if (params?.minSize) searchParams.append('minSize', params.minSize.toString());
  if (params?.maxSize) searchParams.append('maxSize', params.maxSize.toString());
  if (params?.sortBy) searchParams.append('sortBy', params.sortBy);
  if (params?.sortOrder) searchParams.append('sortOrder', params.sortOrder);

  const response = await api.get<ApiResponse<{ documents: Document[] }>>(
    `/documents?${searchParams.toString()}`
  );

  return {
    documents: response.data.data?.documents || [],
    pagination: response.data.pagination || { page: 1, limit: 10, total: 0, totalPages: 0 },
  };
}

export async function getDocument(id: string): Promise<Document> {
  const response = await api.get<ApiResponse<{ document: Document }>>(`/documents/${id}`);
  return response.data.data!.document;
}

export async function uploadDocument(formData: FormData): Promise<Document> {
  const response = await api.post<ApiResponse<{ document: Document }>>(
    '/documents/upload',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );
  return response.data.data!.document;
}

export async function updateDocument(
  id: string,
  data: { name?: string; description?: string; category?: string }
): Promise<Document> {
  const response = await api.put<ApiResponse<{ document: Document }>>(`/documents/${id}`, data);
  return response.data.data!.document;
}

export async function deleteDocument(id: string): Promise<void> {
  await api.delete(`/documents/${id}`);
}

export async function getCategories(): Promise<Category[]> {
  const response = await api.get<ApiResponse<{ categories: Category[] }>>('/categories');
  return response.data.data?.categories || [];
}
