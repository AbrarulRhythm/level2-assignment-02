import { number } from 'zod';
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

const cancelBookingFromDB = async (rawBookingId: string, userId: number) => {
    // Find booking with event date
    const bookingId = Number(rawBookingId);
    const booking = await bookingRepository.findBookingByIdWithEvent(bookingId);
    if (!booking) {
        throw new AppError(404, 'Booking not found');
    }

    // Check ownership
    if (Number(booking.attendee_id) !== Number(userId)) {
        throw new AppError(403, 'You are not allowed to cancel this booking');
    }

    // Already cancelled
    if (booking.status === 'cancelled') {
        throw new AppError(409, 'Booking is already cancelled');
    }

    // Event date already passed
    const eventDate = new Date(booking.event_date);
    if (isNaN(eventDate.getTime()) || eventDate.getTime() <= Date.now()) {
        throw new AppError(400, 'Cannot cancel booking after the event date has already passed');
    }

    const result = await bookingRepository.cancelBookingAndRestoreSeats(bookingId, booking.event_id, booking.tickets_booked);
    return result;
};

export const bookingService = {
    eventBookingFromDB,
    getAllBookingsFromDB,
    cancelBookingFromDB,
};
