import { pool } from '../../config/db';
import AppError from '../../utils/AppError';

const eventBooking = async (eventId: number, userId: number, ticketsCount: number, totalPrice: string) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const seatUpdateResult = await client.query(
            `
            UPDATE events SET

            available_seats = available_seats - $1,
            updated_at = NOW()
            
            WHERE id = $2 AND available_seats >= $1
            RETURNING id, available_seats;
        `,
            [ticketsCount, eventId],
        );

        if ((seatUpdateResult.rowCount ?? 0) === 0) {
            throw new AppError(400, 'Insufficient available seats for this event');
        }

        const bookingInsertResult = await client.query(
            `
            INSERT INTO bookings (
                event_id,
                attendee_id,
                tickets_booked,
                total_price,
                status
            )
            VALUES ($1, $2, $3, $4, 'confirmed') 
            RETURNING *;
        `,
            [eventId, userId, ticketsCount, totalPrice],
        );

        await client.query('COMMIT');
        return bookingInsertResult.rows[0];
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

const findBookingByUserId = async (userId: number | string) => {
    const result = await pool.query(
        `
            SELECT
            b.id,
            json_build_object(
                'id', e.id,
                'title', e.title,
                'date', to_char(e.date AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
                'location', e.location
            ) AS event,
            b.tickets_booked,
            b.total_price,
            b.status,
            b.created_at

            FROM bookings b
            INNER JOIN events e ON b.event_id = e.id
            WHERE b.attendee_id = $1
            ORDER BY b.created_at DESC;
        `,
        [userId],
    );

    return result.rows;
};

const findBookingByIdWithEvent = async (bookingId: number) => {
    const result = await pool.query(
        `
            SELECT 
            b.*,
            e.date AS event_date
            
            FROM bookings b
            INNER JOIN events e ON b.event_id = e.id
            WHERE b.id = $1;
        `,
        [bookingId],
    );

    return result.rows[0] ?? null;
};

const cancelBookingAndRestoreSeats = async (bookingId: number, eventId: number, ticketsBooked: number) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const bookingUpdateResult = await client.query(
            `
                UPDATE bookings
                SET status = 'cancelled',
                    updated_at = NOW()

                WHERE id = $1 AND status <> 'cancelled'
                RETURNING *;
            `,
            [bookingId],
        );

        if ((bookingUpdateResult.rowCount ?? 0) === 0) {
            throw new AppError(409, 'Booking is already cancelled');
        }

        await client.query(
            `
                UPDATE events
                SET available_seats = available_seats + $1,
                    updated_at = NOW()

                WHERE id = $2;
            `,
            [ticketsBooked, eventId],
        );

        await client.query('COMMIT');
        return bookingUpdateResult.rows[0];
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

export const bookingRepository = {
    eventBooking,
    findBookingByUserId,
    findBookingByIdWithEvent,
    cancelBookingAndRestoreSeats,
};
