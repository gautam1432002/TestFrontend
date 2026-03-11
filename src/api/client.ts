import axios from 'axios';
import { useAppStore } from '../store/appStore';

const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
    headers: { 'Content-Type': 'application/json' },
    withCredentials: true,
    timeout: 15000,
});

apiClient.interceptors.request.use((config) => {
    const token = useAppStore.getState().adminToken;
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

apiClient.interceptors.response.use(
    (res) => res,
    (error) => {
        if (error.response?.status === 401) {
            useAppStore.getState().adminLogout();
        }
        return Promise.reject(error);
    }
);

export default apiClient;
