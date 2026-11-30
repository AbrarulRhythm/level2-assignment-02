import { Router } from 'express';
import { bookingController } from './booking.controller';
import auth from '../../middleware/auth.middleware';
import validateRequest from '../../middleware/validate.middleware';
import { bookingIdParamSchema, eventBookingValidationSchema } from './booking.validation';

const router = Router();

router.post('/', auth('attendee', 'organizer'), validateRequest(eventBookingValidationSchema), bookingController.eventBooking);
router.get('/', auth(), bookingController.getAllBookings);
router.patch('/:id/cancel', auth(), validateRequest(bookingIdParamSchema), bookingController.cancelBooking);

export const bookingRoute = router;
