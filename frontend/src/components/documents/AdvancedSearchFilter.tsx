'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';
import { Category } from '@/types';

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

interface AdvancedSearchFilterProps {
  categories: Category[];
  filters: AdvancedFilters;
  onFiltersChange: (filters: AdvancedFilters) => void;
  onReset: () => void;
}

export default function AdvancedSearchFilter({
  categories,
  filters,
  onFiltersChange,
  onReset,
}: AdvancedSearchFilterProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const fileTypes = [
    { value: '', label: 'All Types' },
    { value: 'image', label: 'Images' },
    { value: 'application/pdf', label: 'PDF' },
    { value: 'text', label: 'Text' },
    { value: 'application/msword', label: 'Word Documents' },
  ];

  const sizeOptions = [
    { value: '', label: 'Any Size' },
    { value: '102400', label: '100 KB' },
    { value: '1048576', label: '1 MB' },
    { value: '5242880', label: '5 MB' },
    { value: '10485760', label: '10 MB' },
  ];

  const hasActiveFilters = filters.category || filters.fileType || filters.dateFrom || filters.dateTo || filters.minSize || filters.maxSize;

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="p-4">
        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search documents..."
              value={filters.search || ''}
              onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500"
            />
          </div>

          <select
            value={filters.category || ''}
            onChange={(e) => onFiltersChange({ ...filters, category: e.target.value || undefined })}
            className="px-4 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.name}>{cat.name}</option>
            ))}
          </select>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className={`p-2.5 rounded-lg border transition-colors ${
              isExpanded || hasActiveFilters
                ? 'border-indigo-500 bg-indigo-50 text-indigo-600'
                : 'border-slate-200 text-slate-500 hover:bg-slate-50'
            }`}
            title="Advanced filters"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
          </button>

          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={onReset}>
              Clear
            </Button>
          )}
        </div>
      </div>

      {isExpanded && (
        <div className="border-t border-slate-200 p-4 bg-slate-50 space-y-4 animate-in slide-in-from-top-2 duration-200">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">File Type</label>
              <select
                value={filters.fileType || ''}
                onChange={(e) => onFiltersChange({ ...filters, fileType: e.target.value || undefined })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              >
                {fileTypes.map((ft) => (
                  <option key={ft.value} value={ft.value}>{ft.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Date From</label>
              <input
                type="date"
                value={filters.dateFrom || ''}
                onChange={(e) => onFiltersChange({ ...filters, dateFrom: e.target.value || undefined })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Date To</label>
              <input
                type="date"
                value={filters.dateTo || ''}
                onChange={(e) => onFiltersChange({ ...filters, dateTo: e.target.value || undefined })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Min Size</label>
              <select
                value={filters.minSize || ''}
                onChange={(e) => onFiltersChange({ ...filters, minSize: e.target.value ? parseInt(e.target.value) : undefined })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              >
                {sizeOptions.map((so) => (
                  <option key={so.value} value={so.value}>{so.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-slate-600">Sort By:</label>
              <select
                value={filters.sortBy || 'createdAt'}
                onChange={(e) => onFiltersChange({ ...filters, sortBy: e.target.value as 'name' | 'createdAt' | 'fileSize' })}
                className="px-3 py-1.5 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              >
                <option value="createdAt">Date</option>
                <option value="name">Name</option>
                <option value="fileSize">Size</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-slate-600">Order:</label>
              <div className="flex rounded-lg border border-slate-200 overflow-hidden">
                <button
                  onClick={() => onFiltersChange({ ...filters, sortOrder: 'desc' })}
                  className={`px-3 py-1.5 text-xs font-medium ${
                    (filters.sortOrder || 'desc') === 'desc'
                      ? 'bg-indigo-500 text-white'
                      : 'bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Newest
                </button>
                <button
                  onClick={() => onFiltersChange({ ...filters, sortOrder: 'asc' })}
                  className={`px-3 py-1.5 text-xs font-medium ${
                    filters.sortOrder === 'asc'
                      ? 'bg-indigo-500 text-white'
                      : 'bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Oldest
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
