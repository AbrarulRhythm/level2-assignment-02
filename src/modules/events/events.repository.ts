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

const getSingleEvent = async (eventId: number) => {
    const result = await pool.query(
        `
            SELECT

            e.id,
            e.title,
            e.description,
            e.category,
            e.date,
            e.location,
            e.total_seats,
            e.available_seats,
            e.price,
            e.organizer_id,

            json_build_object(
                'id', u.id,
                'name', u.name,
                'email', u.email
            ) AS organizer,

            e.created_at,
            e.updated_at
            
            FROM events e
            INNER JOIN users u ON e.organizer_id = u.id
            WHERE e.id = $1;
        `,
        [eventId],
    );

    return result.rows[0] ?? null;
};

export const eventsRepository = {
    createEvent,
    getAllEvents,
    getSingleEvent,
};
