import api from './api';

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

export interface SharedDocument {
  document: {
    id: string;
    name: string;
    description: string | null;
    category: string;
    fileSize: number;
    fileType: string;
    createdAt: string;
  };
  signedUrl: string;
}

export async function createShareLink(
  documentId: string,
  options?: { expiresInHours?: number; maxAccess?: number }
): Promise<ShareLink> {
  const response = await api.post('/share', {
    documentId,
    ...options,
  });
  return response.data.data;
}

export async function getShareLinks(documentId: string): Promise<ShareLink[]> {
  const response = await api.get(`/share/document/${documentId}`);
  return response.data.data;
}

export async function accessSharedDocument(token: string): Promise<SharedDocument> {
  const response = await api.get(`/share/access/${token}`);
  return response.data.data;
}

export async function deleteShareLink(linkId: string): Promise<void> {
  await api.delete(`/share/${linkId}`);
}
