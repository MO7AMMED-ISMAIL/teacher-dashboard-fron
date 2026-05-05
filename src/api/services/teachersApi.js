// src/api/services/teachersApi.js
import axiosInstance from '../axiosInstance';

export const teachersApi = {
    list:   (params = {})  => axiosInstance.get('/teachers', { params }),
    get:    (id)           => axiosInstance.get(`/teachers/${id}`),
    create: (payload)      => axiosInstance.post('/teachers', payload),
    update: (id, payload)  => axiosInstance.put(`/teachers/${id}`, payload),
    remove: (id)           => axiosInstance.delete(`/teachers/${id}`),
};

export default teachersApi;
