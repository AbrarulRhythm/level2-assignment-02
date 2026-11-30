export interface ICreateEvent {
    title: string;
    description: string;
    category: string;
    date: string;
    location: string;
    total_seats: number;
    available_seats: number;
    price: number;
    organizer_id: string | number;
}

export interface IUpdateEventPayload {
    title?: string;
    description?: string;
    category?: string;
    date?: string;
    location?: string;
    total_seats?: number;
    price?: number | string;
}
