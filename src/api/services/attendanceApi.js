// src/api/services/attendanceApi.js
import axiosInstance from '../axiosInstance';

export const attendanceApi = {
    submit:     (payload)         => axiosInstance.post('/attendance', payload),
    list:       (params = {})     => axiosInstance.get('/attendance', { params }),
    get:        (id)              => axiosInstance.get(`/attendance/${id}`),
    getSummary: (teacherSubjectId) => axiosInstance.get('/attendance/summary', { params: { teacherSubject: teacherSubjectId } }),
};

export default attendanceApi;
