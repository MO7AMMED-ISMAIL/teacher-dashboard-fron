// src/api/services/teacherSubjectsApi.js
import axiosInstance from '../axiosInstance';

export const teacherSubjectsApi = {
    list:   (params = {})  => axiosInstance.get('/teacher-subjects', { params }),
    get:    (id)           => axiosInstance.get(`/teacher-subjects/${id}`),
    create: (payload)      => axiosInstance.post('/teacher-subjects', payload),
    update: (id, payload)  => axiosInstance.put(`/teacher-subjects/${id}`, payload),
    remove: (id)           => axiosInstance.delete(`/teacher-subjects/${id}`),
};

export default teacherSubjectsApi;
