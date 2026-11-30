import express, { type Application, type Request, type Response } from 'express';
import cors from 'cors';
import globalErrorHandler from './middleware/error.middleware';
import { userRoute } from './modules/auth/users.route';
import { eventRoute } from './modules/event/events.route';
import { bookingRoute } from './modules/booking/booking.route';
import AppError from './utils/AppError';

const app: Application = express();

const corsOptions = {
    origin: ['http://localhost:3000'],
    optionsSuccessStatus: 200,
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req: Request, res: Response) => {
    res.status(200).json({
        success: true,
        message: 'This is root route',
        author: 'Abrarul Rhythm',
    });
});

app.use('/api/v1/auth', userRoute);
app.use('/api/v1/events', eventRoute);
app.use('/api/v1/bookings', bookingRoute);

app.use((req, res, next) => {
    next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));
});

app.use(globalErrorHandler);

export default app;
