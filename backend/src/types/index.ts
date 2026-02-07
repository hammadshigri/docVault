import { Request } from 'express';

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserWithPassword extends User {
  passwordHash: string;
}

export interface JwtPayload {
  userId: string;
  email: string;
  role: string;
}

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

export interface CustomRequest extends Request {
  user: {
    id: string;
    email: string;
    role: string;
  };
}

export interface Document {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  category: string;
  s3Key: string;
  s3Url: string;
  fileSize: number;
  fileType: string;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  createdAt: Date;
}

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: Date;
}

export interface ShareLink {
  id: string;
  documentId: string;
  token: string;
  expiresAt: Date | null;
  accessCount: number;
  maxAccess: number | null;
  createdAt: Date;
}

export interface DocumentVersion {
  id: string;
  documentId: string;
  version: number;
  s3Key: string;
  s3Url: string;
  fileSize: number;
  fileType: string;
  createdAt: Date;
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

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface DocumentQueryParams extends PaginationParams {
  category?: string;
  search?: string;
  fileType?: string;
  dateFrom?: string;
  dateTo?: string;
  minSize?: number;
  maxSize?: number;
  sortBy?: 'name' | 'createdAt' | 'fileSize';
  sortOrder?: 'asc' | 'desc';
}
