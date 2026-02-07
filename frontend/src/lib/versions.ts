import api from './api';

export interface DocumentVersion {
  id: string;
  documentId: string;
  version: number;
  fileSize: number;
  fileType: string;
  createdAt: string;
  signedUrl?: string;
}

export async function getVersions(documentId: string): Promise<DocumentVersion[]> {
  const response = await api.get(`/versions/${documentId}`);
  return response.data.data;
}

export async function uploadNewVersion(documentId: string, file: File): Promise<any> {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await api.post(`/versions/${documentId}/upload`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data.data;
}

export async function getVersionFile(documentId: string, version: number): Promise<string> {
  const response = await api.get(`/versions/${documentId}/${version}`);
  return response.data.data.signedUrl;
}

export async function restoreVersion(documentId: string, version: number): Promise<any> {
  const response = await api.post(`/versions/${documentId}/restore/${version}`);
  return response.data.data;
}
