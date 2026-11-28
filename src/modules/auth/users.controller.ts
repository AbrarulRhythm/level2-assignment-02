import type { NextFunction, Request, Response } from 'express';
import { usersService } from './users.service';
import sendResponse from '../../utils/sendResponse';

const signupUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await usersService.signupUserIntoDB(req.body);

        sendResponse(res, {
            statusCode: 201,
            success: true,
            message: 'User registered successfully',
            data: result,
        });
    } catch (error: any) {
        next(error);
    }
};

// User Login
const loginUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await usersService.loginUserIntoDB(req.body);

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: 'Login successful',
            data: result,
        });
    } catch (error: any) {
        next(error);
    }
};

export const usersController = {
    signupUser,
    loginUser,
};
