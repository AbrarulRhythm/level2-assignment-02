import express, { type Application, type Request, type Response } from 'express';
import cors from 'cors';
import globalErrorHandler from './middleware/error.middleware';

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

app.use(globalErrorHandler);

export default app;
