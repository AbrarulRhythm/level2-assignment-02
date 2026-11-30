import { z } from 'zod';

export const eventBookingValidationSchema = z.object({
    body: z.object({
        event_id: z
            .number('Event ID must be a number')
            .int('Event ID must be an integer')
            .positive('Event ID must be greater than 0')
            .max(2147483647, 'Invalid event ID'),
        tickets_booked: z.number('Tickets booked must be a number').int('Tickets booked must be an integer').min(1, 'Must be at least 1'),
    }),
});

export const bookingIdParamSchema = z.object({
    params: z.object({
        id: z.coerce
            .number('Invalid booking ID')
            .int('Invalid booking ID')
            .positive('Invalid booking ID')
            .max(2147483647, 'Invalid booking ID'),
    }),
});
