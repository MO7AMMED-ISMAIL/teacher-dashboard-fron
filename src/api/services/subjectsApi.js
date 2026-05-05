// src/api/services/subjectsApi.js
import axiosInstance from '../axiosInstance';

export const subjectsApi = {
    list:   (params = {})  => axiosInstance.get('/subjects', { params }),
    get:    (id)           => axiosInstance.get(`/subjects/${id}`),
    create: (payload)      => axiosInstance.post('/subjects', payload),
    update: (id, payload)  => axiosInstance.put(`/subjects/${id}`, payload),
    remove: (id)           => axiosInstance.delete(`/subjects/${id}`),
};

export default subjectsApi;
