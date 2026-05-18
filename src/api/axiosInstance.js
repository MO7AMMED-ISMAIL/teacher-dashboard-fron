// src/api/axiosInstance.js
import axios from 'axios';
import { store } from '../store';
import { logout } from '../store';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api/v1';

const axiosInstance = axios.create({
    baseURL: BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// ── Request Interceptor ──────────────────────────────────────────────────────
axiosInstance.interceptors.request.use(
    (config) => {
        // Read token directly from Redux store (redux-persist keeps it in sync)
        const token = store.getState().auth?.token;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// ── Response Interceptor ─────────────────────────────────────────────────────
axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;

        if (status === 401) {
            // Token expired or invalid → dispatch Redux logout (also clears persisted storage)
            store.dispatch(logout());
            window.location.href = '/login';
        }

        if (status === 403) {
            window.location.href = '/';
        }

        return Promise.reject(error);
    }
);

export default axiosInstance;