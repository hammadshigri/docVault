'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useSocket, useSocketEvent } from '@/hooks/useSocket';
import { PageSpinner } from '@/components/ui/Spinner';
import Button from '@/components/ui/Button';
import NotificationBell from '@/components/notifications/NotificationBell';
import FileUpload from '@/components/documents/FileUpload';
import DocumentList from '@/components/documents/DocumentList';
import AdvancedSearchFilter, { AdvancedFilters } from '@/components/documents/AdvancedSearchFilter';
import Pagination from '@/components/documents/Pagination';
import { getDocuments, getCategories } from '@/lib/documents';
import { Document, Category } from '@/types';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const { user, isAuthenticated, isLoading: authLoading, logout } = useAuth();
  const { isConnected } = useSocket();
  const router = useRouter();

  const [documents, setDocuments] = useState<Document[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState<AdvancedFilters>({});
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 9,
    total: 0,
    totalPages: 0,
  });

  const fetchDocuments = useCallback(async () => {
    try {
      setIsLoading(true);
      const result = await getDocuments({
        page,
        limit: 9,
        category: filters.category || undefined,
        search: filters.search || undefined,
        fileType: filters.fileType || undefined,
        startDate: filters.dateFrom || undefined,
        endDate: filters.dateTo || undefined,
        minSize: filters.minSize || undefined,
        maxSize: filters.maxSize || undefined,
        sortBy: filters.sortBy || undefined,
        sortOrder: filters.sortOrder || undefined,
      });
      setDocuments(result.documents);
      setPagination(result.pagination);
    } catch (error) {
      console.error('Failed to fetch documents:', error);
      toast.error('Failed to load documents');
    } finally {
      setIsLoading(false);
    }
  }, [page, filters]);

  const fetchCategories = useCallback(async () => {
    try {
      const cats = await getCategories();
      setCategories(cats);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchCategories();
      fetchDocuments();
    }
  }, [isAuthenticated, fetchCategories, fetchDocuments]);

  useSocketEvent<{ document: Document }>('document:uploaded', (data) => {
    toast.success('New document uploaded!');
    fetchDocuments();
  });

  useSocketEvent<{ document: Document }>('document:updated', (data) => {
    toast.success('Document updated!');
    fetchDocuments();
  });

  useSocketEvent<{ documentId: string }>('document:deleted', (data) => {
    toast.success('Document deleted!');
    fetchDocuments();
  });

  useEffect(() => {
    setPage(1);
  }, [filters]);

  const handleFiltersChange = (newFilters: AdvancedFilters) => {
    setFilters(newFilters);
  };

  const handleResetFilters = () => {
    setFilters({});
  };

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, authLoading, router]);

  if (authLoading || !isAuthenticated) {
    return <PageSpinner />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <span className="text-xl font-bold text-slate-900">DocVault</span>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isConnected ? 'bg-green-500 animate-pulse' : 'bg-slate-300'
                  }`}
                />
                <span className="text-xs text-slate-500">
                  {isConnected ? 'Live' : 'Offline'}
                </span>
              </div>

              <NotificationBell />

              <div className="flex items-center gap-3">
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-medium text-slate-900">{user?.name}</p>
                  <p className="text-xs text-slate-500">{user?.email}</p>
                </div>
                <div className="w-9 h-9 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center font-semibold">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
              </div>

              <Button variant="ghost" size="sm" onClick={logout}>
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                  />
                </svg>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome back, {user?.name?.split(' ')[0]}!
          </h1>
          <p className="text-slate-600 mt-1">
            Manage your documents and files from your personal dashboard.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <FileUpload
              categories={categories}
              onUploadSuccess={fetchDocuments}
            />
          </div>

          <div className="lg:col-span-2 space-y-4">
            <AdvancedSearchFilter
              categories={categories}
              filters={filters}
              onFiltersChange={handleFiltersChange}
              onReset={handleResetFilters}
            />

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-slate-900">
                  Your Documents
                </h2>
                <span className="text-sm text-slate-500">
                  {pagination.total} document{pagination.total !== 1 ? 's' : ''}
                </span>
              </div>

              <DocumentList
                documents={documents}
                categories={categories}
                isLoading={isLoading}
                onDocumentUpdated={fetchDocuments}
                onDocumentDeleted={fetchDocuments}
              />

              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                total={pagination.total}
                limit={pagination.limit}
                onPageChange={setPage}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
