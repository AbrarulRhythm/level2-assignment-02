import { Router } from 'express';
import { eventsController } from './events.controller';
import validateRequest from '../../middleware/validate.middleware';
import { createEventValidationSchema, eventIdParamSchema, updateEventValidationSchema } from './events.validation';
import auth from '../../middleware/auth.middleware';

const router = Router();

router.post('/', auth('organizer'), validateRequest(createEventValidationSchema), eventsController.createEvent);
router.get('/', eventsController.getAllEvents);
router.get('/:id', validateRequest(eventIdParamSchema), eventsController.getSingleEvent);
router.patch('/:id', auth('organizer'), validateRequest(updateEventValidationSchema), eventsController.updateEvent);
router.delete('/:id', auth('organizer'), validateRequest(eventIdParamSchema), eventsController.deleteEvent);

export const eventRoute = router;
