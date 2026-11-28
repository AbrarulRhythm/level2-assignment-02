import { Router } from 'express';
import { eventsController } from './events.controller';
import validateRequest from '../../middleware/validate.middleware';
import { createEventValidationSchema } from './events.validation';
import auth from '../../middleware/auth.middleware';

const router = Router();

router.post('/', auth('organizer'), validateRequest(createEventValidationSchema), eventsController.createEvent);

export const eventRoute = router;
