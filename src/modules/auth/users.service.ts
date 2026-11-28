import bcrypt from 'bcryptjs';
import AppError from '../../utils/AppError';
import { userRepository } from './users.repository';
import type { IUserLogin, IUserRegister } from './users.interface';
import jwt, { type SignOptions } from 'jsonwebtoken';
import config from '../../config/env';
import type { StringValue } from 'ms';

const signupUserIntoDB = async (payload: IUserRegister) => {
    const { name, email, password, role } = payload;

    const existingUser = await userRepository.findUserByEmail(email);
    if (existingUser) {
        throw new AppError(409, 'Email already registered');
    }

    const hashPassword = await bcrypt.hash(password, 10);

    return await userRepository.createUser(name, email, hashPassword, role);
};

// User Login
const loginUserIntoDB = async (payload: IUserLogin) => {
    const { email, password } = payload;

    // Check user exist
    const user = await userRepository.findUserByEmail(email);
    if (!user) {
        throw new AppError(401, 'Invalid email or password');
    }

    // Match password
    const matchPassword = await bcrypt.compare(password, user.password);
    if (!matchPassword) {
        throw new AppError(401, 'Invalid email or password');
    }

    const jwtPayload = {
        id: user.id,
        role: user.role,
    };

    const signOptions: SignOptions = {
        expiresIn: config.jwt_expires_in as StringValue,
    };

    const accessToken = jwt.sign(jwtPayload, config.jwt_secret, signOptions);

    const { id, name, email: userEmail, role } = user;
    return { token: accessToken, user: { id, name, email: userEmail, role } };
};

export const usersService = {
    signupUserIntoDB,
    loginUserIntoDB,
};
