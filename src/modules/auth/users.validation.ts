import { xid, z } from 'zod';

export const signupUserValidationSchema = z.object({
    body: z.object({
        name: z.string().trim().min(1, 'Name must be at least 1 characters'),
        email: z.string().trim().toLowerCase().email('Invalid email'),
        password: z.string().min(4, 'Password must be at least 4 characters'),
        role: z
            .enum(['attendee', 'organizer'], {
                message: 'Role must be either attendee or organizer',
            })
            .optional(),
    }),
});

export const userLoginValidationSchema = z.object({
    body: z.object({
        email: z.string().trim().toLowerCase().email('Invalid email'),
        password: z.string().min(1, 'Password is required'),
    }),
});
