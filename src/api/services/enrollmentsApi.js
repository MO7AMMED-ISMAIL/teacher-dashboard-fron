// src/api/services/enrollmentsApi.js
import axiosInstance from '../axiosInstance';

export const enrollmentsApi = {
    list:   (params = {})              => axiosInstance.get('/enrollments', { params }),
    create: (payload)                  => axiosInstance.post('/enrollments', payload),
    remove: (id, params = {})          => axiosInstance.delete(`/enrollments/${id}`, { params }),
};

export default enrollmentsApi;
