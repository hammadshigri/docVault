'use client';

import { useState, useEffect, useRef } from 'react';
import { Document } from '@/types';
import { getVersions, uploadNewVersion, getVersionFile, restoreVersion, DocumentVersion } from '@/lib/versions';
import Button from '@/components/ui/Button';
import { formatDate, formatFileSize } from '@/lib/utils';
import toast from 'react-hot-toast';

interface VersionsModalProps {
  document: Document;
  onClose: () => void;
  onVersionRestored: () => void;
}

export default function VersionsModal({ document, onClose, onVersionRestored }: VersionsModalProps) {
  const [versions, setVersions] = useState<DocumentVersion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [restoringVersion, setRestoringVersion] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadVersions();
  }, [document.id]);

  const loadVersions = async () => {
    try {
      const data = await getVersions(document.id);
      setVersions(data);
    } catch (error) {
      toast.error('Failed to load versions');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUploadNewVersion = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      await uploadNewVersion(document.id, file);
      toast.success('New version uploaded');
      await loadVersions();
      onVersionRestored();
    } catch (error) {
      toast.error('Failed to upload new version');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRestore = async (version: number) => {
    setRestoringVersion(version);
    try {
      await restoreVersion(document.id, version);
      toast.success(`Restored to version ${version}`);
      await loadVersions();
      onVersionRestored();
    } catch (error) {
      toast.error('Failed to restore version');
    } finally {
      setRestoringVersion(null);
    }
  };

  const handleDownloadVersion = async (version: number) => {
    try {
      const signedUrl = await getVersionFile(document.id, version);
      window.open(signedUrl, '_blank');
    } catch (error) {
      toast.error('Failed to get version file');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Version History</h2>
            <p className="text-sm text-slate-500 truncate max-w-xs">{document.name}</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-auto">
          <div className="bg-indigo-50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-indigo-900">Upload New Version</h3>
                <p className="text-xs text-indigo-600 mt-1">Replace the current file with a new version</p>
              </div>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleUploadNewVersion}
                  className="hidden"
                  accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
                />
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  isLoading={isUploading}
                  size="sm"
                >
                  <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  Upload
                </Button>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-slate-900 mb-3">Previous Versions</h3>

            {isLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-slate-100 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : versions.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-4">No version history available</p>
            ) : (
              <div className="space-y-2">
                {versions.map((v, index) => (
                  <div
                    key={v.id}
                    className={`border rounded-lg p-3 ${
                      index === 0 ? 'border-indigo-200 bg-indigo-50' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                          index === 0 ? 'bg-indigo-500 text-white' : 'bg-slate-200 text-slate-600'
                        }`}>
                          v{v.version}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-900">
                            Version {v.version}
                            {index === 0 && <span className="ml-2 text-xs text-indigo-600">(Current)</span>}
                          </p>
                          <p className="text-xs text-slate-500">
                            {formatDate(v.createdAt)} • {formatFileSize(v.fileSize)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleDownloadVersion(v.version)}
                          className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                          title="Download this version"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                        </button>
                        {index !== 0 && (
                          <button
                            onClick={() => handleRestore(v.version)}
                            disabled={restoringVersion === v.version}
                            className="p-1.5 text-slate-500 hover:text-green-600 hover:bg-green-50 rounded transition-colors disabled:opacity-50"
                            title="Restore this version"
                          >
                            {restoringVersion === v.version ? (
                              <div className="w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                              </svg>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
