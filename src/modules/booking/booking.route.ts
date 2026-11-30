import { Router } from 'express';
import { bookingController } from './booking.controller';
import auth from '../../middleware/auth.middleware';
import validateRequest from '../../middleware/validate.middleware';
import { eventBookingValidationSchema } from './booking.validation';

const router = Router();

router.post('/', auth('attendee', 'organizer'), validateRequest(eventBookingValidationSchema), bookingController.eventBooking);

export const bookingRoute = router;
