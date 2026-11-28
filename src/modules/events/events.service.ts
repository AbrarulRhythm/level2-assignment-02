import type { ICreateEvent } from './events.interface';
import { eventsRepository } from './events.repository';

const createEventIntoDB = async (payload: ICreateEvent, organizer_id: number) => {
    const { title, description, category, date, location, total_seats, price } = payload;

    const available_seats = total_seats;

    return await eventsRepository.createEvent(
        title,
        description,
        category,
        date,
        location,
        total_seats,
        available_seats,
        price,
        organizer_id,
    );
};

const getAllEventsFromDB = async (search?: string) => {
    const normalizedSearch = search && search.trim().length > 0 ? search.trim() : undefined;

    const result = await eventsRepository.getAllEvents(normalizedSearch);

    return result;
};

export const eventsService = {
    createEventIntoDB,
    getAllEventsFromDB,
};
