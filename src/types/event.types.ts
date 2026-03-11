export interface TEvent {
    id: string;
    title: string;
    description: string;
    category: string;
    icon: string;
    maxParticipants: number;
    prizes: string[];
    eventDate: string;
    isActive: boolean;
    order: number;
    participantCount?: number;
}

export interface EventPayload {
    title: string;
    description: string;
    category: string;
    icon: string;
    maxParticipants: number;
    prizes: string[];
    eventDate: string;
    isActive: boolean;
}

export interface ReorderPayload {
    orderedIds: string[];
}
