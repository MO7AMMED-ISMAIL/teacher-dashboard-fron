// src/api/services/schedulesApi.js
import axiosInstance from '../axiosInstance';

export const schedulesApi = {
    list:   (params = {})  => axiosInstance.get('/schedules', { params }),
    get:    (id)           => axiosInstance.get(`/schedules/${id}`),
    create: (payload)      => axiosInstance.post('/schedules', payload),
    update: (id, payload)  => axiosInstance.put(`/schedules/${id}`, payload),
    remove: (id)           => axiosInstance.delete(`/schedules/${id}`),
};

export default schedulesApi;
