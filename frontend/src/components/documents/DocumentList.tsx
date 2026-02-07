'use client';

import { useState } from 'react';
import { Document, Category } from '@/types';
import { formatDate, formatFileSize } from '@/lib/utils';
import Button from '@/components/ui/Button';
import EditDocumentModal from './EditDocumentModal';
import DeleteConfirmModal from './DeleteConfirmModal';
import DocumentPreviewModal from './DocumentPreviewModal';
import ShareModal from './ShareModal';
import VersionsModal from './VersionsModal';

interface DocumentListProps {
  documents: Document[];
  categories: Category[];
  isLoading: boolean;
  onDocumentUpdated: () => void;
  onDocumentDeleted: () => void;
}

export default function DocumentList({
  documents,
  categories,
  isLoading,
  onDocumentUpdated,
  onDocumentDeleted,
}: DocumentListProps) {
  const [editingDocument, setEditingDocument] = useState<Document | null>(null);
  const [deletingDocument, setDeletingDocument] = useState<Document | null>(null);
  const [previewDocument, setPreviewDocument] = useState<Document | null>(null);
  const [sharingDocument, setSharingDocument] = useState<Document | null>(null);
  const [versioningDocument, setVersioningDocument] = useState<Document | null>(null);

  const getCategoryColor = (categoryName: string) => {
    const category = categories.find((c) => c.name === categoryName);
    return category?.color || '#6B7280';
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith('image/')) return '🖼️';
    if (fileType === 'application/pdf') return '📄';
    if (fileType.includes('word')) return '📝';
    if (fileType === 'text/plain') return '📃';
    return '📁';
  };

  const handleDownload = async (doc: Document) => {
    const url = doc.signedUrl || doc.s3Url;
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = doc.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch {
      window.open(url, '_blank');
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="bg-white rounded-xl border border-slate-200 p-4 animate-pulse">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-slate-200 rounded-lg" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-slate-200 rounded w-3/4" />
                <div className="h-3 bg-slate-200 rounded w-1/2" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
        <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-slate-900 mb-2">No documents yet</h3>
        <p className="text-slate-600">Upload your first document to get started!</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {documents.map((doc) => (
          <div
            key={doc.id}
            className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition-shadow duration-200 card-hover"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-xl shrink-0">
                {getFileIcon(doc.fileType)}
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-slate-900 truncate">{doc.name}</h3>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <span
                    className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                    style={{
                      backgroundColor: `${getCategoryColor(doc.category)}20`,
                      color: getCategoryColor(doc.category),
                    }}
                  >
                    {doc.category}
                  </span>
                  <span className="text-xs text-slate-400">{formatFileSize(doc.fileSize)}</span>
                  {doc.version > 1 && (
                    <span className="text-xs text-indigo-500 font-medium">v{doc.version}</span>
                  )}
                </div>
                {doc.description && (
                  <p className="text-sm text-slate-500 mt-1 truncate">{doc.description}</p>
                )}
                <p className="text-xs text-slate-400 mt-2">{formatDate(doc.createdAt)}</p>
              </div>
            </div>

            <div className="flex items-center gap-1 mt-4 pt-3 border-t border-slate-100">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setPreviewDocument(doc)}
                title="Preview"
                className="px-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDownload(doc)}
                title="Download"
                                className="px-2"

              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSharingDocument(doc)}
                title="Share"
                                className="px-2"

                                
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setVersioningDocument(doc)}
                title="Versions"
                                className="px-2"

              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setEditingDocument(doc)}
                title="Edit"
                                className="px-2"

              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setDeletingDocument(doc)}
                className=" px-2 text-red-600 hover:text-red-700 hover:bg-red-50 "
                title="Delete"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </Button>
            </div>
          </div>
        ))}
      </div>

      {previewDocument && (
        <DocumentPreviewModal
          document={previewDocument}
          onClose={() => setPreviewDocument(null)}
          onDownload={() => handleDownload(previewDocument)}
        />
      )}

      {sharingDocument && (
        <ShareModal
          document={sharingDocument}
          onClose={() => setSharingDocument(null)}
        />
      )}

      {versioningDocument && (
        <VersionsModal
          document={versioningDocument}
          onClose={() => setVersioningDocument(null)}
          onVersionRestored={onDocumentUpdated}
        />
      )}

      {editingDocument && (
        <EditDocumentModal
          document={editingDocument}
          categories={categories}
          onClose={() => setEditingDocument(null)}
          onSuccess={() => {
            setEditingDocument(null);
            onDocumentUpdated();
          }}
        />
      )}

      {deletingDocument && (
        <DeleteConfirmModal
          document={deletingDocument}
          onClose={() => setDeletingDocument(null)}
          onSuccess={() => {
            setDeletingDocument(null);
            onDocumentDeleted();
          }}
        />
      )}
    </>
  );
}
