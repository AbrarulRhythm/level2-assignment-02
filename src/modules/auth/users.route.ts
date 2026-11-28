import { Router } from 'express';
import { usersController } from './users.controller';
import validateRequest from '../../middleware/validate.middleware';
import { signupUserValidationSchema, userLoginValidationSchema } from './users.validation';
import auth from '../../middleware/auth.middleware';

const router = Router();

router.post('/signup', auth('organizer'), validateRequest(signupUserValidationSchema), usersController.signupUser);
router.post('/login', validateRequest(userLoginValidationSchema), usersController.loginUser);

export const userRoute = router;
