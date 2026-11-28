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

export const eventsService = {
    createEventIntoDB,
};
