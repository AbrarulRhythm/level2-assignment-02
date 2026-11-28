import { pool } from '../../config/db';

const findUserByEmail = async (email: string) => {
    const result = await pool.query(
        `
            SELECT * FROM users WHERE email = $1
        `,
        [email],
    );

    return result.rows[0] ?? null;
};

const findUserById = async (id: number) => {
    const result = await pool.query(
        `
            SELECT * FROM users WHERE id = $1
        `,
        [id],
    );

    return result.rows[0] ?? null;
};

const createUser = async (name: string, email: string, hashPassword: string, role?: string) => {
    const result = await pool.query(
        `
            INSERT INTO users (name, email, password, role) VALUES
            ($1, $2, $3, COALESCE($4::varchar, 'attendee')) RETURNING id, name, email, role, created_at, updated_at;
        `,
        [name, email, hashPassword, role],
    );

    return result.rows[0];
};

export const userRepository = {
    findUserByEmail,
    findUserById,
    createUser,
};
