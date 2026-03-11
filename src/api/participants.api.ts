import type {
    Participant,
    RegisterPayload,
    RegisterResponse,
    UpdateParticipantPayload,
    ToggleWinnerPayload,
    BulkSendResponse,
    ParticipantLookupResponse,
} from '../types/participant.types';
import type { PaginatedResponse } from '../types/api.types';
import { MOCK_PARTICIPANTS } from '../data/defaults';

const STORAGE_KEY = 'taarunyam_participants';

const fetchLocalParticipants = (): Participant[] => {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_PARTICIPANTS));
        return MOCK_PARTICIPANTS;
    }
    return JSON.parse(data);
};

const saveParticipants = (data: Participant[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    window.dispatchEvent(new Event('participantsUpdated'));
};

export const registerParticipant = async (payload: RegisterPayload): Promise<RegisterResponse> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const all = fetchLocalParticipants();
    const newParticipant: Participant = {
        id: 'TR-' + Date.now() + Math.floor(Math.random() * 1000),
        certificateId: crypto.randomUUID(),
        name: payload.name,
        email: payload.email,
        mobile: payload.mobile,
        college: payload.college,
        course: payload.course,
        year: payload.year as Participant['year'],
        events: payload.events,
        registeredAt: new Date().toISOString(),
        isWinner: false,
        winnerEvent: null,
        certificateIssued: false,
        certificateSentAt: null,
    };
    saveParticipants([newParticipant, ...all]);
    return {
        message: 'Registered successfully',
        participant: newParticipant,
    };
};

export const lookupParticipant = async (query: string): Promise<ParticipantLookupResponse> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const all = fetchLocalParticipants();
    const q = query.toLowerCase();
    const participant = all.find((p) =>
        p.email.toLowerCase() === q ||
        p.certificateId.toLowerCase() === q ||
        p.id.toLowerCase() === q
    );

    if (!participant) {
        return { found: false };
    }
    return {
        found: true,
        participant: { id: participant.id, name: participant.name, certificateId: participant.certificateId }
    };
};

export const getParticipants = async (params?: {
    search?: string;
    page?: number;
    pageSize?: number;
    event?: string;
    isWinner?: boolean;
    certificateSent?: boolean;
}): Promise<PaginatedResponse<Participant>> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    let all = fetchLocalParticipants();

    if (params?.search) {
        const q = params.search.toLowerCase();
        all = all.filter((p) => p.name.toLowerCase().includes(q) || p.email.toLowerCase().includes(q) || p.id.toLowerCase().includes(q));
    }

    if (params?.event && params.event !== 'all') {
        all = all.filter((p) => p.events.includes(params.event!));
    }

    if (params?.isWinner !== undefined) {
        all = all.filter((p) => p.isWinner === params.isWinner);
    }

    const count = all.length;
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 10;
    const results = all.slice((page - 1) * pageSize, page * pageSize);
    const totalPages = Math.ceil(count / pageSize);

    return {
        results,
        count,
        currentPage: page,
        totalPages,
        next: page < totalPages ? `?page=${page + 1}` : null,
        previous: page > 1 ? `?page=${page - 1}` : null
    };
};

export const updateParticipant = async (id: string, payload: UpdateParticipantPayload): Promise<Participant> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const all = fetchLocalParticipants();
    const idx = all.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error('Not found');

    // Process year before assigning back to ensure type correctness
    const processedPayload: any = { ...payload };
    if (processedPayload.year) {
        processedPayload.year = processedPayload.year as Participant['year'];
    }

    all[idx] = { ...all[idx], ...processedPayload };
    saveParticipants(all);
    return all[idx];
};

export const deleteParticipant = async (id: string): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    let all = fetchLocalParticipants();
    all = all.filter((p) => p.id !== id);
    saveParticipants(all);
};

export const toggleWinner = async (id: string, payload: ToggleWinnerPayload): Promise<Participant> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const all = fetchLocalParticipants();
    const idx = all.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error('Not found');

    // API was checking if they had *any* winner event but only one payload prop (eventId) was sent
    // We'll toggle it string/null
    const isNowWinner = !all[idx].isWinner;
    all[idx] = { ...all[idx], isWinner: isNowWinner, winnerEvent: isNowWinner ? payload.eventId : null };
    saveParticipants(all);
    return all[idx];
};

export const sendCertificateEmail = async (id: string): Promise<{ message: string; sentAt: string }> => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    const all = fetchLocalParticipants();
    const idx = all.findIndex((p) => p.id === id);
    if (idx !== -1) {
        all[idx].certificateSentAt = new Date().toISOString();
        saveParticipants(all);
    }
    return { message: 'Sent successfully', sentAt: new Date().toISOString() };
};

export const bulkSendCertificates = async (ids?: string[]): Promise<BulkSendResponse> => {
    await new Promise((resolve) => setTimeout(resolve, 600));
    const all = fetchLocalParticipants();
    let sentCount = 0;
    let failedCount = 0;

    all.forEach((p, idx) => {
        if (!ids || ids.includes(p.id)) {
            all[idx].certificateSentAt = new Date().toISOString();
            sentCount++;
        }
    });
    saveParticipants(all);
    return { sent: sentCount, failed: failedCount, message: 'Bulk send completed' };
};

export const bulkDeleteParticipants = async (ids: string[]): Promise<{ deleted: number }> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    let all = fetchLocalParticipants();
    const initialLen = all.length;
    all = all.filter((p) => !ids.includes(p.id));
    saveParticipants(all);
    return { deleted: initialLen - all.length };
};

export const exportParticipantsCSV = async (): Promise<Blob> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const all = fetchLocalParticipants();
    let csv = 'ID,Name,Email,Mobile,College,Course,Year,Registered At,Winner\n';
    all.forEach((p) => {
        csv += `${p.id},${p.name},${p.email},${p.mobile},${p.college},${p.course},${p.year},${p.registeredAt},${p.isWinner}\n`;
    });
    return new Blob([csv], { type: 'text/csv' });
};
