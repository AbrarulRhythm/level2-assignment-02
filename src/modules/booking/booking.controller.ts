import type { NextFunction, Request, Response } from 'express';
import { bookingService } from './booking.service';
import sendResponse from '../../utils/sendResponse';
import AppError from '../../utils/AppError';

const eventBooking = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            throw new AppError(401, 'Unauthorized user');
        }
        const result = await bookingService.eventBookingFromDB(req.body, userId);

        sendResponse(res, {
            statusCode: 201,
            success: true,
            message: 'Tickets booked successfully',
            data: result,
        });
    } catch (error: any) {
        next(error);
    }
};

const getAllBookings = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            throw new AppError(401, 'Unauthorized user');
        }

        const result = await bookingService.getAllBookingsFromDB(userId);

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: 'Bookings retrieved successfully',
            data: result,
        });
    } catch (error: any) {
        next(error);
    }
};

const cancelBooking = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const userId = req.user?.id;
        if (!userId) {
            throw new AppError(401, 'Unauthorized user');
        }

        const result = await bookingService.cancelBookingFromDB(id as string, userId);

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: 'Booking cancelled successfully',
            data: result,
        });
    } catch (error: any) {
        next(error);
    }
};

export const bookingController = {
    eventBooking,
    getAllBookings,
    cancelBooking,
};
