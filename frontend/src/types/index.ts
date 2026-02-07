export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  name: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface Document {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  category: string;
  s3Key: string;
  s3Url: string;
  signedUrl?: string;
  fileSize: number;
  fileType: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'document_uploaded' | 'document_updated' | 'document_deleted' | 'system';
  title: string;
  message: string;
  read: boolean;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface ShareLink {
  id: string;
  token: string;
  documentId: string;
  expiresAt: string | null;
  maxAccess: number | null;
  accessCount: number;
  shareUrl: string;
  createdAt: string;
}

export interface DocumentVersion {
  id: string;
  documentId: string;
  version: number;
  fileSize: number;
  fileType: string;
  createdAt: string;
  signedUrl?: string;
}

export interface AdvancedFilters {
  search?: string;
  category?: string;
  fileType?: string;
  dateFrom?: string;
  dateTo?: string;
  minSize?: number;
  maxSize?: number;
  sortBy?: 'name' | 'createdAt' | 'fileSize';
  sortOrder?: 'asc' | 'desc';
}
