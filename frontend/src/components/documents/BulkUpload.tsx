'use client';

import { useState, useCallback, useRef } from 'react';
import { uploadDocument } from '@/lib/documents';
import { Category } from '@/types';
import Button from '@/components/ui/Button';
import { formatFileSize } from '@/lib/utils';
import toast from 'react-hot-toast';

interface BulkUploadProps {
  onUploadSuccess: () => void;
  categories: Category[];
}

interface QueuedFile {
  id: string;
  file: File;
  name: string;
  category: string;
  status: 'pending' | 'uploading' | 'success' | 'error';
  progress: number;
  error?: string;
}

const ALLOWED_TYPES = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain', 'image/png', 'image/jpeg', 'image/jpg'];
const MAX_SIZE = 10 * 1024 * 1024;

export default function BulkUpload({ onUploadSuccess, categories }: BulkUploadProps) {
  const [files, setFiles] = useState<QueuedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [defaultCategory, setDefaultCategory] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return 'Invalid file type';
    }
    if (file.size > MAX_SIZE) {
      return 'File too large (max 10MB)';
    }
    return null;
  };

  const handleFilesSelect = (selectedFiles: FileList) => {
    const newFiles: QueuedFile[] = [];
    
    Array.from(selectedFiles).forEach((file) => {
      const error = validateFile(file);
      newFiles.push({
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        file,
        name: file.name.replace(/\.[^/.]+$/, ''),
        category: defaultCategory,
        status: error ? 'error' : 'pending',
        progress: 0,
        error: error || undefined,
      });
    });
    
    setFiles((prev) => [...prev, ...newFiles]);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files.length > 0) {
      handleFilesSelect(e.dataTransfer.files);
    }
  }, [defaultCategory]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFilesSelect(e.target.files);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const updateFile = (id: string, updates: Partial<QueuedFile>) => {
    setFiles((prev) => prev.map((f) => f.id === id ? { ...f, ...updates } : f));
  };

  const uploadAllFiles = async () => {
    const pendingFiles = files.filter((f) => f.status === 'pending' && f.category);
    
    if (pendingFiles.length === 0) {
      toast.error('No files ready to upload. Ensure all files have a category selected.');
      return;
    }

    setIsUploading(true);
    let successCount = 0;
    let errorCount = 0;

    for (const qf of pendingFiles) {
      updateFile(qf.id, { status: 'uploading', progress: 30 });
      
      try {
        const formData = new FormData();
        formData.append('file', qf.file);
        formData.append('name', qf.name);
        formData.append('description', '');
        formData.append('category', qf.category);

        await uploadDocument(formData);
        
        updateFile(qf.id, { status: 'success', progress: 100 });
        successCount++;
      } catch (error: unknown) {
        const axiosError = error as { response?: { data?: { error?: { message?: string } } } };
        const message = axiosError.response?.data?.error?.message || 'Upload failed';
        updateFile(qf.id, { status: 'error', error: message });
        errorCount++;
      }
    }

    setIsUploading(false);

    if (successCount > 0) {
      toast.success(`Successfully uploaded ${successCount} file${successCount > 1 ? 's' : ''}`);
      onUploadSuccess();
    }
    if (errorCount > 0) {
      toast.error(`Failed to upload ${errorCount} file${errorCount > 1 ? 's' : ''}`);
    }
  };

  const clearCompleted = () => {
    setFiles((prev) => prev.filter((f) => f.status !== 'success'));
  };

  const clearAll = () => {
    setFiles([]);
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return '🖼️';
    if (type === 'application/pdf') return '📄';
    if (type.includes('word')) return '📝';
    return '📁';
  };

  const getStatusIcon = (status: QueuedFile['status']) => {
    switch (status) {
      case 'pending':
        return <span className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-xs">⏳</span>;
      case 'uploading':
        return <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />;
      case 'success':
        return <span className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs">✓</span>;
      case 'error':
        return <span className="w-5 h-5 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-xs">✗</span>;
    }
  };

  const pendingCount = files.filter((f) => f.status === 'pending').length;
  const readyCount = files.filter((f) => f.status === 'pending' && f.category).length;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-slate-900">Bulk Upload</h2>
        {files.length > 0 && (
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={clearCompleted}>
              Clear Completed
            </Button>
            <Button variant="ghost" size="sm" onClick={clearAll} className="text-red-600">
              Clear All
            </Button>
          </div>
        )}
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          Default Category (for new files)
        </label>
        <select
          value={defaultCategory}
          onChange={(e) => setDefaultCategory(e.target.value)}
          className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500"
        >
          <option value="">Select a category</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.name}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
        className={`
          relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
          transition-all duration-200 mb-4
          ${isDragging 
            ? 'border-indigo-500 bg-indigo-50' 
            : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50'
          }
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleInputChange}
          accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
          multiple
          className="hidden"
        />
        
        <div className="space-y-2">
          <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto">
            <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>
          <p className="text-slate-600">
            <span className="font-medium text-indigo-600">Click to select files</span> or drag and drop
          </p>
          <p className="text-sm text-slate-400">Multiple files allowed • PDF, DOC, DOCX, TXT, PNG, JPG (max 10MB each)</p>
        </div>
      </div>

      {files.length > 0 && (
        <>
          <div className="space-y-2 max-h-64 overflow-auto">
            {files.map((qf) => (
              <div
                key={qf.id}
                className={`flex items-center gap-3 p-3 rounded-lg border ${
                  qf.status === 'error' ? 'border-red-200 bg-red-50' :
                  qf.status === 'success' ? 'border-green-200 bg-green-50' :
                  'border-slate-200 bg-slate-50'
                }`}
              >
                <span className="text-xl">{getFileIcon(qf.file.type)}</span>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={qf.name}
                      onChange={(e) => updateFile(qf.id, { name: e.target.value })}
                      disabled={qf.status !== 'pending'}
                      className="flex-1 bg-transparent border-none text-sm font-medium text-slate-900 focus:outline-none focus:ring-0 disabled:text-slate-600"
                    />
                    <span className="text-xs text-slate-400 shrink-0">{formatFileSize(qf.file.size)}</span>
                  </div>
                  
                  {qf.status === 'pending' && (
                    <select
                      value={qf.category}
                      onChange={(e) => updateFile(qf.id, { category: e.target.value })}
                      className="mt-1 text-xs px-2 py-1 rounded border border-slate-200 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-200"
                    >
                      <option value="">Select category</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.name}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  )}
                  
                  {qf.error && (
                    <p className="text-xs text-red-600 mt-1">{qf.error}</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {getStatusIcon(qf.status)}
                  {qf.status === 'pending' && (
                    <button
                      onClick={() => removeFile(qf.id)}
                      className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-slate-500">
              {readyCount} of {pendingCount} files ready to upload
            </p>
            <Button
              onClick={uploadAllFiles}
              isLoading={isUploading}
              disabled={isUploading || readyCount === 0}
            >
              Upload All ({readyCount})
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
