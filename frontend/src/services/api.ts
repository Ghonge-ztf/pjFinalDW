import axios from 'axios';
import type { Directory, File, Template, Document, DocumentData } from '../types';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const directoryService = {
  getAll: async (): Promise<Directory[]> => {
    const { data } = await api.get('/directories');
    return data;
  },

  getById: async (id: number): Promise<Directory> => {
    const { data } = await api.get(`/directories/${id}`);
    return data;
  },

  create: async (directory: Partial<Directory>): Promise<Directory> => {
    const { data } = await api.post('/directories', directory);
    return data;
  },

  update: async (id: number, directory: Partial<Directory>): Promise<Directory> => {
    const { data } = await api.put(`/directories/${id}`, directory);
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/directories/${id}`);
  },
};

export const fileService = {
  getAll: async (directoryId?: number): Promise<File[]> => {
    const params = directoryId ? { directory_id: directoryId } : {};
    const { data } = await api.get('/files', { params });
    return data;
  },

  getById: async (id: number): Promise<File> => {
    const { data } = await api.get(`/files/${id}`);
    return data;
  },

  upload: async (file: File, directoryId: number): Promise<File> => {
    const formData = new FormData();
    formData.append('file', file as unknown as Blob);
    formData.append('directory_id', directoryId.toString());

    const { data } = await api.post('/files', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  download: async (id: number): Promise<Blob> => {
    const { data } = await api.get(`/files/${id}/download`, {
      responseType: 'blob',
    });
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/files/${id}`);
  },
};

export const templateService = {
  getAll: async (): Promise<Template[]> => {
    const { data } = await api.get('/templates');
    return data;
  },

  getById: async (id: number): Promise<Template> => {
    const { data } = await api.get(`/templates/${id}`);
    return data;
  },

  create: async (
    file: File,
    fields: any[],
    directoryId: number
  ): Promise<Template> => {
    const formData = new FormData();
    formData.append('file', file as unknown as Blob);
    formData.append('fields', JSON.stringify(fields));
    formData.append('directory_id', directoryId.toString());

    const { data } = await api.post('/templates', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/templates/${id}`);
  },
};

export const documentService = {
  createFromTemplate: async (
    templateId: number,
    directoryId: number,
    name: string,
    data: DocumentData
  ): Promise<Document> => {
    const { data: result } = await api.post('/documents/from-template', {
      template_id: templateId,
      directory_id: directoryId,
      name,
      data: JSON.stringify(data),
    });
    return result;
  },

  update: async (id: number, data: DocumentData): Promise<Document> => {
    const { data: result } = await api.put(`/documents/${id}`, {
      data: JSON.stringify(data),
    });
    return result;
  },

  complete: async (id: number): Promise<Document> => {
    const { data } = await api.post(`/documents/${id}/complete`);
    return data;
  },

  exportPdf: async (id: number): Promise<Blob> => {
    const { data } = await api.get(`/documents/${id}/export-pdf`, {
      responseType: 'blob',
    });
    return data;
  },
};

export default api;