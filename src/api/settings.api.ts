import apiClient from './client';
import type { SiteSettings } from '../types/settings.types';

export const getSiteSettings = async (): Promise<SiteSettings> => {
    const { data } = await apiClient.get<SiteSettings>('/api/settings/');
    return data;
};

export const updateSiteSettings = async (payload: Partial<SiteSettings>): Promise<SiteSettings> => {
    const { data } = await apiClient.put<SiteSettings>('/api/admin/settings/', payload);
    return data;
};
