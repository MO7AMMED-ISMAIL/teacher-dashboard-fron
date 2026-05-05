// src/api/services/adminDashboardApi.js
import axiosInstance from '../axiosInstance';

export const adminDashboardApi = {
    getAdminDashboard: () => axiosInstance.get('/admin/dashboard'),
};

export default adminDashboardApi;
