import apiClient from './client';
import type { LoginPayload, LoginResponse } from '../types/api.types';

export const loginAdmin = async (payload: LoginPayload): Promise<LoginResponse> => {
    const { data } = await apiClient.post<LoginResponse>('/api/auth/admin/login/', payload);
    return data;
};

export const logoutAdmin = async (): Promise<void> => {
    await apiClient.post('/api/auth/admin/logout/');
};
