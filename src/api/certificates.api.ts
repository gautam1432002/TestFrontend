import apiClient from './client';
import type {
    Certificate,
    CertificateVerifyResponse,
    CertificateStats,
    CertSettings,
    CertificateType,
} from '../types/certificate.types';
import type { PaginatedResponse } from '../types/api.types';

export const verifyCertificate = async (qrToken: string): Promise<CertificateVerifyResponse> => {
    const { data } = await apiClient.get<CertificateVerifyResponse>(`/api/certificates/verify/${qrToken}/`);
    return data;
};

export const getCertificates = async (params?: {
    type?: CertificateType;
    isSent?: boolean;
    page?: number;
}): Promise<PaginatedResponse<Certificate>> => {
    const { data } = await apiClient.get<PaginatedResponse<Certificate>>('/api/admin/certificates/', { params });
    return data;
};

export const getCertificateStats = async (): Promise<CertificateStats> => {
    const { data } = await apiClient.get<CertificateStats>('/api/admin/certificates/stats/');
    return data;
};

export const generateAllCertificates = async (): Promise<{ generated: number; message: string }> => {
    const { data } = await apiClient.post<{ generated: number; message: string }>('/api/admin/certificates/generate-all/');
    return data;
};

export const distributeCertificates = async (): Promise<{ sent: number; failed: number }> => {
    const { data } = await apiClient.post<{ sent: number; failed: number }>('/api/admin/certificates/distribute/');
    return data;
};

export const revokeCertificate = async (id: string): Promise<Certificate> => {
    const { data } = await apiClient.post<Certificate>(`/api/admin/certificates/${id}/revoke/`);
    return data;
};

export const reinstateCertificate = async (id: string): Promise<Certificate> => {
    const { data } = await apiClient.post<Certificate>(`/api/admin/certificates/${id}/reinstate/`);
    return data;
};

export const getCertSettings = async (): Promise<CertSettings> => {
    const { data } = await apiClient.get<CertSettings>('/api/admin/certificates/settings/');
    return data;
};

export const updateCertSettings = async (payload: Partial<CertSettings>): Promise<CertSettings> => {
    const { data } = await apiClient.put<CertSettings>('/api/admin/certificates/settings/', payload);
    return data;
};
