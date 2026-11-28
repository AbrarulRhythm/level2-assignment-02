import type { NextFunction, Request, Response } from 'express';
import type { Role } from '../types';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import config from '../config/env';
import { userRepository } from '../modules/auth/users.repository';
import AppError from '../utils/AppError';

const auth = (...roles: Role[]) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            // Check token exist
            const authHeader = req.headers.authorization;
            if (!authHeader) {
                throw new AppError(401, 'Unauthorized');
            }

            const parts = authHeader?.trim().split(/\s+/);
            let token: string | undefined;

            if (parts?.length === 2 && parts[0]?.toLowerCase() === 'bearer') {
                token = parts[1];
            } else if (parts?.length === 1) {
                token = parts[0];
            }

            if (!token) {
                throw new AppError(401, 'Unauthorized');
            }

            // Verify token
            let decoded: { id: number; role: Role };
            try {
                decoded = jwt.verify(token, config.jwt_secret) as { id: number; role: Role };
            } catch {
                throw new AppError(401, 'Invalid or expired token');
            }

            // Check user exist
            const user = await userRepository.findUserById(decoded.id);
            if (!user) {
                throw new AppError(401, 'Unauthorized');
            }

            // * RBAC
            if (roles.length && !roles.includes(user.role)) {
                throw new AppError(403, 'Forbidden');
            }

            req.user = { id: user.id, role: user.role };
            next();
        } catch (error: any) {
            next(error);
        }
    };
};

export default auth;
