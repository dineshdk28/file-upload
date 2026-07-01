import api from './axios';

export const uploadFiles = (formData, onUploadProgress) =>
  api.post('/files/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  });

export const listFiles = (params) => api.get('/files', { params });
export const getFile = (id) => api.get(`/files/${id}`);
export const downloadFileUrl = (id) =>
  `${api.defaults.baseURL}/files/${id}/download`;
export const renameFile = (id, name) => api.put(`/files/${id}/rename`, { name });
export const moveFile = (id, folder_id) => api.put(`/files/${id}/move`, { folder_id });
export const deleteFile = (id) => api.delete(`/files/${id}`);
