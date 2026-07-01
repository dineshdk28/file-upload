import api from './axios';

export const createFolder = (data) => api.post('/folders', data);
export const listFolders = (params) => api.get('/folders', { params });
export const getFolder = (id) => api.get(`/folders/${id}`);
export const renameFolder = (id, name) => api.put(`/folders/${id}/rename`, { name });
export const deleteFolder = (id) => api.delete(`/folders/${id}`);
