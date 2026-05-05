// src/api/services/studentsApi.js
import axiosInstance from '../axiosInstance';

export const studentsApi = {
    list:   (params = {})  => axiosInstance.get('/students', { params }),
    get:    (id)           => axiosInstance.get(`/students/${id}`),
    create: (payload)      => axiosInstance.post('/students', payload),
    update: (id, payload)  => axiosInstance.put(`/students/${id}`, payload),
    remove: (id)           => axiosInstance.delete(`/students/${id}`),
};

export default studentsApi;
