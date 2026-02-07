'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { accessSharedDocument, SharedDocument } from '@/lib/share';
import Button from '@/components/ui/Button';
import { formatFileSize, formatDate } from '@/lib/utils';

export default function SharedDocumentPage() {
  const params = useParams();
  const token = params.token as string;
  
  const [sharedDoc, setSharedDoc] = useState<SharedDocument | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSharedDocument();
  }, [token]);

  const loadSharedDocument = async () => {
    try {
      const data = await accessSharedDocument(token);
      setSharedDoc(data);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'This link is invalid or has expired');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!sharedDoc) return;
    
    try {
      const response = await fetch(sharedDoc.signedUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = sharedDoc.document.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch {
      window.open(sharedDoc.signedUrl, '_blank');
    }
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith('image/')) return '🖼️';
    if (fileType === 'application/pdf') return '📄';
    if (fileType.includes('word')) return '📝';
    if (fileType === 'text/plain') return '📃';
    return '📁';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Loading shared document...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-slate-900 mb-2">Access Denied</h1>
          <p className="text-slate-600 mb-6">{error}</p>
          <a href="/login" className="text-indigo-600 hover:text-indigo-700 font-medium">
            Go to Login →
          </a>
        </div>
      </div>
    );
  }

  if (!sharedDoc) return null;

  const { document: doc, signedUrl } = sharedDoc;
  const isImage = doc.fileType.startsWith('image/');
  const isPDF = doc.fileType === 'application/pdf';

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center text-2xl">
                  {getFileIcon(doc.fileType)}
                </div>
                <div>
                  <h1 className="text-lg font-bold text-slate-900">{doc.name}</h1>
                  <p className="text-sm text-slate-500">
                    {formatFileSize(doc.fileSize)} • {doc.category} • {formatDate(doc.createdAt)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="secondary" onClick={() => window.open(signedUrl, '_blank')}>
                  <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                  Open
                </Button>
                <Button onClick={handleDownload}>
                  <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Download
                </Button>
              </div>
            </div>
            {doc.description && (
              <p className="mt-3 text-sm text-slate-600">{doc.description}</p>
            )}
          </div>

          <div className="p-4 bg-slate-100 min-h-[400px] flex items-center justify-center">
            {isImage ? (
              <img
                src={signedUrl}
                alt={doc.name}
                className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-lg"
              />
            ) : isPDF ? (
              <iframe
                src={`${signedUrl}#view=FitH`}
                className="w-full h-[70vh] rounded-lg shadow-lg bg-white"
                title={doc.name}
              />
            ) : (
              <div className="text-center p-8">
                <div className="w-20 h-20 bg-slate-200 rounded-2xl flex items-center justify-center mx-auto mb-4 text-4xl">
                  {getFileIcon(doc.fileType)}
                </div>
                <p className="text-slate-600 mb-4">Preview not available for this file type</p>
                <Button onClick={handleDownload}>
                  Download to view
                </Button>
              </div>
            )}
          </div>
        </div>

        <p className="text-center text-sm text-slate-500 mt-6">
          Shared via <span className="font-medium text-indigo-600">Document Management System</span>
        </p>
      </div>
    </div>
  );
}
