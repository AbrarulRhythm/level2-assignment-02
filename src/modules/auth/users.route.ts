import { Router } from 'express';
import { usersController } from './users.controller';
import validateRequest from '../../middleware/validate.middleware';
import { signupUserValidationSchema } from './users.validation';

const router = Router();

router.post('/signup', validateRequest(signupUserValidationSchema), usersController.signupUser);

export const userRoute = router;
