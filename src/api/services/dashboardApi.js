// src/api/services/dashboardApi.js
import axiosInstance from '../axiosInstance';

export const dashboardApi = {
    getTeacherDashboard: () => axiosInstance.get('/dashboard/teacher'),
};

export default dashboardApi;
