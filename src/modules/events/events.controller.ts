import type { NextFunction, Request, Response } from 'express';
import sendResponse from '../../utils/sendResponse';
import { eventsService } from './events.service';
import AppError from '../../utils/AppError';
import { number } from 'zod';

const createEvent = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const organizerId = req.user?.id;
        if (!organizerId) {
            throw new AppError(401, 'Unauthorized user');
        }

        const result = await eventsService.createEventIntoDB(req.body, organizerId);

        sendResponse(res, {
            statusCode: 201,
            success: true,
            message: 'Event created successfully',
            data: result,
        });
    } catch (error: any) {
        next(error);
    }
};

const getAllEvents = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const search = typeof req.query.search === 'string' ? req.query.search.trim() : undefined;

        const result = await eventsService.getAllEventsFromDB(search);

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: 'Events retrieved successfully',
            data: result,
        });
    } catch (error: any) {
        next(error);
    }
};

const getSingleEvent = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const result = await eventsService.getSingleEventFromDB(id as string);

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: 'Event retrieved successfully',
            data: result,
        });
    } catch (error: any) {
        next(error);
    }
};

const updateEvent = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const organizerId = req.user?.id;
        if (!organizerId) {
            throw new AppError(401, 'Unauthorized user');
        }

        const result = await eventsService.updateEventFromDB(id as string, req.body, organizerId);

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: 'Event updated successfully',
            data: result,
        });
    } catch (error: any) {
        next(error);
    }
};

const deleteEvent = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const organizerId = req.user?.id;
        if (!organizerId) {
            throw new AppError(401, 'Unauthorized user');
        }

        const result = await eventsService.eventDeleteFromDB(id as string, organizerId);

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: 'Event deleted successfully',
            data: result,
        });
    } catch (error: any) {
        next(error);
    }
};

export const eventsController = {
    createEvent,
    getAllEvents,
    getSingleEvent,
    updateEvent,
    deleteEvent,
};
