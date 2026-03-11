import apiClient from './client';
import type { TEvent, EventPayload, ReorderPayload } from '../types/event.types';

export const getPublicEvents = async (): Promise<TEvent[]> => {
    const { data } = await apiClient.get<TEvent[]>('/api/events/');
    return data;
};

export const getAdminEvents = async (): Promise<TEvent[]> => {
    const { data } = await apiClient.get<TEvent[]>('/api/admin/events/');
    return data;
};

export const createEvent = async (payload: EventPayload): Promise<TEvent> => {
    const { data } = await apiClient.post<TEvent>('/api/admin/events/', payload);
    return data;
};

export const updateEvent = async (id: string, payload: Partial<EventPayload>): Promise<TEvent> => {
    const { data } = await apiClient.put<TEvent>(`/api/admin/events/${id}/`, payload);
    return data;
};

export const deleteEvent = async (id: string): Promise<void> => {
    await apiClient.delete(`/api/admin/events/${id}/`);
};

export const reorderEvents = async (payload: ReorderPayload): Promise<void> => {
    await apiClient.post('/api/admin/events/reorder/', payload);
};
