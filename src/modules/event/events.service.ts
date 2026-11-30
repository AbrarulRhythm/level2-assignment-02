import AppError from '../../utils/AppError';
import type { ICreateEvent, IUpdateEventPayload } from './events.interface';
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

const getSingleEventFromDB = async (id: string) => {
    const eventId = Number(id);
    const result = await eventsRepository.getSingleEvent(eventId);

    if (!result) {
        throw new AppError(404, 'Event not found');
    }

    return result;
};

const UPDATABLE_FIELDS = ['title', 'description', 'category', 'date', 'location', 'total_seats', 'price'] as const;

const updateEventFromDB = async (id: string, payload: IUpdateEventPayload, organizerId: number | string) => {
    const eventId = Number(id);

    // Check esisting events
    const existingEvent = await eventsRepository.findEventById(eventId);
    if (!existingEvent) {
        throw new AppError(404, 'Event not found');
    }

    // Check ownership
    if (Number(existingEvent.organizer_id) !== Number(organizerId)) {
        throw new AppError(403, 'You are not allowed to update this event');
    }

    // Pick only allowed fields from request body
    const fieldsToUpdate: Record<string, any> = {};
    for (const key of UPDATABLE_FIELDS) {
        if (payload[key] !== undefined) {
            fieldsToUpdate[key] = payload[key];
        }
    }

    // At least one updatable field is required
    if (Object.keys(fieldsToUpdate).length === 0) {
        throw new AppError(400, 'At least one updatable field is required');
    }

    // Seat adjustment rule when total_seats is updated
    if (fieldsToUpdate.total_seats !== undefined) {
        const total_seats = Number(fieldsToUpdate.total_seats);

        const sold = await eventsRepository.getConfirmedTicketsCount(eventId);
        const newAvailableSeats = total_seats - sold;

        if (newAvailableSeats < 0) {
            throw new AppError(400, `Cannot set total_seats below already sold tickets (${sold})`);
        }

        fieldsToUpdate.total_seats = total_seats;
        fieldsToUpdate.available_seats = newAvailableSeats;
    }

    const result = await eventsRepository.updateEvent(eventId, fieldsToUpdate);
    return result;
};

const eventDeleteFromDB = async (id: string, organizerId: number | string) => {
    const eventId = Number(id);

    // Check existing events
    const existingEvent = await eventsRepository.findEventById(eventId);
    if (!existingEvent) {
        throw new AppError(404, 'Event not found');
    }

    // Check ownership
    if (Number(existingEvent.organizer_id) !== Number(organizerId)) {
        throw new AppError(403, 'You are not allowed to delete this event');
    }

    // Check confirmed bookings
    const hasConfirmed = await eventsRepository.hasConfirmedBookings(eventId);

    if (hasConfirmed) {
        throw new AppError(400, 'Cannot delete event with confirmed bookings');
    }

    await eventsRepository.deleteEventById(eventId);

    return null;
};

export const eventsService = {
    createEventIntoDB,
    getAllEventsFromDB,
    getSingleEventFromDB,
    updateEventFromDB,
    eventDeleteFromDB,
};
