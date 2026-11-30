import AppError from '../../utils/AppError';
import { eventsRepository } from '../events/events.repository';
import type { IEventBooking } from './booking.interface';
import { bookingRepository } from './booking.repository';

const eventBookingFromDB = async (payload: IEventBooking, userId: number | string) => {
    const { event_id, tickets_booked } = payload;
    const eventId = Number(event_id);
    const ticketsCount = Number(tickets_booked);

    // Check event exist
    const eventExist = await eventsRepository.findEventById(eventId);
    if (!eventExist) {
        throw new AppError(404, 'Event not found');
    }

    // Check event organizer
    if (Number(eventExist.organizer_id) === Number(userId)) {
        throw new AppError(403, 'Organizers cannot book their own events');
    }

    // Check event date
    const eventDate = new Date(eventExist.date);
    if (isNaN(eventDate.getTime()) || eventDate.getTime() <= Date.now()) {
        throw new AppError(400, 'Event date has already passed');
    }

    // Check available seats
    if (Number(eventExist.available_seats) < ticketsCount) {
        throw new AppError(400, 'Insufficient available seats for this event');
    }

    // Calculate total price
    const totalPrice = (Number(eventExist.price) * ticketsCount).toFixed(2);

    const result = await bookingRepository.eventBooking(eventId, Number(userId), ticketsCount, totalPrice);

    return result;
};

const getAllBookingsFromDB = async (userId: number | string) => {
    const result = await bookingRepository.findBookingByUserId(userId);
    return result;
};

export const bookingService = {
    eventBookingFromDB,
    getAllBookingsFromDB,
};
