// src/api/services/authApi.js
import axiosInstance from '../axiosInstance';

export const authApi = {
    dashboardLogin: (credentials) =>
        axiosInstance.post('/auth/dashboard/login', credentials),

    createFirstAdmin: (payload) =>
        axiosInstance.post('/auth/create-admin', payload),

    me: () => axiosInstance.get('/auth/me'),

    logout: () => axiosInstance.post('/auth/logout'),
};

export default authApi;
