import apiClient from './client';
import type {
    AdminStats,
    EventWiseStat,
    CollegeWiseStat,
    TimelineStat,
    YearWiseStat,
} from '../types/api.types';

export const getAdminStats = async (): Promise<AdminStats> => {
    const { data } = await apiClient.get<AdminStats>('/api/admin/analytics/stats/');
    return data;
};

export const getEventWiseStats = async (): Promise<EventWiseStat[]> => {
    const { data } = await apiClient.get<EventWiseStat[]>('/api/admin/analytics/event-wise/');
    return data;
};

export const getCollegeWiseStats = async (limit?: number): Promise<CollegeWiseStat[]> => {
    const { data } = await apiClient.get<CollegeWiseStat[]>('/api/admin/analytics/college-wise/', { params: { limit } });
    return data;
};

export const getRegistrationTimeline = async (days?: number): Promise<TimelineStat[]> => {
    const { data } = await apiClient.get<TimelineStat[]>('/api/admin/analytics/registration-timeline/', { params: { days } });
    return data;
};

export const getYearWiseStats = async (): Promise<YearWiseStat[]> => {
    const { data } = await apiClient.get<YearWiseStat[]>('/api/admin/analytics/year-wise/');
    return data;
};
