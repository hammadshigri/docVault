'use client';

import { useState, useEffect } from 'react';
import { Document } from '@/types';
import { createShareLink, getShareLinks, deleteShareLink, ShareLink } from '@/lib/share';
import Button from '@/components/ui/Button';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

interface ShareModalProps {
  document: Document;
  onClose: () => void;
}

export default function ShareModal({ document, onClose }: ShareModalProps) {
  const [shareLinks, setShareLinks] = useState<ShareLink[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [expiresInHours, setExpiresInHours] = useState<number | undefined>(undefined);
  const [maxAccess, setMaxAccess] = useState<number | undefined>(undefined);

  useEffect(() => {
    loadShareLinks();
  }, [document.id]);

  const loadShareLinks = async () => {
    try {
      const links = await getShareLinks(document.id);
      setShareLinks(links);
    } catch (error) {
      toast.error('Failed to load share links');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateLink = async () => {
    setIsCreating(true);
    try {
      const link = await createShareLink(document.id, { expiresInHours, maxAccess });
      setShareLinks([link, ...shareLinks]);
      toast.success('Share link created');
    } catch (error) {
      toast.error('Failed to create share link');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteLink = async (linkId: string) => {
    try {
      await deleteShareLink(linkId);
      setShareLinks(shareLinks.filter((l) => l.id !== linkId));
      toast.success('Share link deleted');
    } catch (error) {
      toast.error('Failed to delete share link');
    }
  };

  const copyToClipboard = (url: string) => {
    navigator.clipboard.writeText(url);
    toast.success('Link copied to clipboard');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Share Document</h2>
            <p className="text-sm text-slate-500 truncate max-w-xs">{document.name}</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-auto">
          <div className="bg-slate-50 rounded-xl p-4 space-y-4">
            <h3 className="text-sm font-medium text-slate-900">Create New Share Link</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Expires After (hours)
                </label>
                <select
                  value={expiresInHours || ''}
                  onChange={(e) => setExpiresInHours(e.target.value ? parseInt(e.target.value) : undefined)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                >
                  <option value="">Never expires</option>
                  <option value="1">1 hour</option>
                  <option value="24">24 hours</option>
                  <option value="168">7 days</option>
                  <option value="720">30 days</option>
                </select>
              </div>
              
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Max Access Count
                </label>
                <select
                  value={maxAccess || ''}
                  onChange={(e) => setMaxAccess(e.target.value ? parseInt(e.target.value) : undefined)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                >
                  <option value="">Unlimited</option>
                  <option value="1">1 view</option>
                  <option value="5">5 views</option>
                  <option value="10">10 views</option>
                  <option value="100">100 views</option>
                </select>
              </div>
            </div>

            <Button onClick={handleCreateLink} isLoading={isCreating} className="w-full">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
              Generate Link
            </Button>
          </div>

          <div>
            <h3 className="text-sm font-medium text-slate-900 mb-3">Active Share Links</h3>
            
            {isLoading ? (
              <div className="space-y-2">
                {[1, 2].map((i) => (
                  <div key={i} className="h-20 bg-slate-100 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : shareLinks.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-4">No share links created yet</p>
            ) : (
              <div className="space-y-2">
                {shareLinks.map((link) => (
                  <div key={link.id} className="bg-white border border-slate-200 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <input
                          type="text"
                          value={link.shareUrl}
                          readOnly
                          className="flex-1 text-xs bg-slate-50 border border-slate-200 rounded px-2 py-1 text-slate-600 truncate"
                        />
                        <button
                          onClick={() => copyToClipboard(link.shareUrl)}
                          className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                          title="Copy link"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDeleteLink(link.id)}
                          className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Delete link"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span>Views: {link.accessCount}{link.maxAccess ? `/${link.maxAccess}` : ''}</span>
                      <span>Created: {formatDate(link.createdAt)}</span>
                      {link.expiresAt && (
                        <span className={new Date(link.expiresAt) < new Date() ? 'text-red-500' : ''}>
                          {new Date(link.expiresAt) < new Date() ? 'Expired' : `Expires: ${formatDate(link.expiresAt)}`}
                        </span>
                      )}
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
