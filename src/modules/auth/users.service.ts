import bcrypt from 'bcryptjs';
import AppError from '../../utils/AppError';
import { userRepository } from './users.repository';
import type { IUserRegister } from './users.interface';

const signupUserIntoDB = async (payload: IUserRegister) => {
    const { name, email, password, role } = payload;

    const existingUser = await userRepository.findUserByEmail(email);
    if (existingUser) {
        throw new AppError(409, 'Email already registered');
    }

    const hashPassword = await bcrypt.hash(password, 10);

    return await userRepository.createUser(name, email, hashPassword, role);
};

export const usersService = {
    signupUserIntoDB,
};
