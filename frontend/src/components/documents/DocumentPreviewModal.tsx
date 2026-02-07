'use client';

import { useState, useEffect } from 'react';
import { Document } from '@/types';
import Button from '@/components/ui/Button';
import { formatFileSize, formatDate } from '@/lib/utils';

interface DocumentPreviewModalProps {
  document: Document;
  onClose: () => void;
  onDownload: () => void;
}

export default function DocumentPreviewModal({
  document,
  onClose,
  onDownload,
}: DocumentPreviewModalProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const url = document.signedUrl || document.s3Url;
  const isImage = document.fileType.startsWith('image/');
  const isPDF = document.fileType === 'application/pdf';
  const isText = document.fileType === 'text/plain';

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  const handleLoad = () => {
    setIsLoading(false);
  };

  const handleError = () => {
    setIsLoading(false);
    setError('Failed to load preview');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-5xl mx-4 max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center text-xl">
              {isImage ? '🖼️' : isPDF ? '📄' : isText ? '📃' : '📁'}
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900 truncate max-w-md">
                {document.name}
              </h2>
              <p className="text-sm text-slate-500">
                {formatFileSize(document.fileSize)} • {formatDate(document.createdAt)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={onDownload}>
              <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download
            </Button>
            <Button variant="ghost" size="sm" onClick={() => window.open(url, '_blank')}>
              <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              Open
            </Button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-slate-100 min-h-[400px] flex items-center justify-center p-4">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-100 z-10">
              <div className="text-center">
                <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-3" />
                <p className="text-slate-600">Loading preview...</p>
              </div>
            </div>
          )}

          {error && (
            <div className="text-center p-8">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <p className="text-slate-600 mb-4">{error}</p>
              <Button onClick={() => window.open(url, '_blank')}>
                Open in new tab
              </Button>
            </div>
          )}

          {!error && isImage && (
            <img
              src={url}
              alt={document.name}
              className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-lg"
              onLoad={handleLoad}
              onError={handleError}
            />
          )}

          {!error && isPDF && (
            <iframe
              src={`${url}#view=FitH`}
              className="w-full h-[70vh] rounded-lg shadow-lg bg-white"
              onLoad={handleLoad}
              onError={handleError}
              title={document.name}
            />
          )}

          {!error && isText && (
            <TextPreview url={url} onLoad={handleLoad} onError={handleError} />
          )}

          {!error && !isImage && !isPDF && !isText && (
            <div className="text-center p-8">
              <div className="w-20 h-20 bg-slate-200 rounded-2xl flex items-center justify-center mx-auto mb-4 text-4xl">
                📁
              </div>
              <p className="text-slate-600 mb-2">Preview not available for this file type</p>
              <p className="text-sm text-slate-500 mb-4">{document.fileType}</p>
              <Button onClick={onDownload}>
                Download to view
              </Button>
            </div>
          )}
        </div>

        {document.description && (
          <div className="px-6 py-3 border-t border-slate-200 bg-white">
            <p className="text-sm text-slate-600">
              <span className="font-medium">Description:</span> {document.description}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function TextPreview({ url, onLoad, onError }: { url: string; onLoad: () => void; onError: () => void }) {
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch');
        return res.text();
      })
      .then((text) => {
        setContent(text);
        setLoading(false);
        onLoad();
      })
      .catch(() => {
        setLoading(false);
        onError();
      });
  }, [url, onLoad, onError]);

  if (loading) return null;

  return (
    <pre className="w-full h-[70vh] overflow-auto bg-white rounded-lg shadow-lg p-6 text-sm text-slate-800 font-mono whitespace-pre-wrap">
      {content}
    </pre>
  );
}
