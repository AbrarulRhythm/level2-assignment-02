import { pool } from '../../config/db';

const createEvent = async (
    title: string,
    description: string,
    category: string,
    date: string,
    location: string,
    total_seats: number,
    available_seats: number,
    price: number,
    organizer_id: number,
) => {
    const result = await pool.query(
        `
            INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id) VALUES 
            ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *
        `,
        [title, description, category, date, location, total_seats, available_seats, price, organizer_id],
    );

    return result.rows[0];
};

const getAllEvents = async (search?: string) => {
    if (search) {
        const query = `
            SELECT * FROM events WHERE 
            title ILIKE $1 OR description ILIKE $1
            ORDER BY created_at DESC;
        `;
        const escaped = search.replace(/[\\%_]/g, '\\$&');
        const values = [`%${escaped}%`];
        const result = await pool.query(query, values);
        return result.rows;
    }

    const query = `
        SELECT * FROM events
        ORDER BY created_at DESC;
    `;

    const result = await pool.query(query);
    return result.rows;
};

export const eventsRepository = {
    createEvent,
    getAllEvents,
};
