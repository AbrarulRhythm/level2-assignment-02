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

const getConfirmedTicketsCount = async (eventId: number): Promise<number> => {
    const result = await pool.query(
        `
            SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
            FROM bookings
            WHERE event_id = $1 AND status = 'confirmed'
        `,
        [eventId],
    );

    return result.rows[0].sold;
};

const findEventById = async (eventId: number) => {
    const result = await pool.query(
        `
            SELECT * FROM events WHERE id = $1
        `,
        [eventId],
    );

    return result.rows[0] ?? null;
};

const ALLOWED_COLUMNS = ['title', 'description', 'category', 'date', 'location', 'total_seats', 'available_seats', 'price'];

const updateEvent = async (eventId: number, fieldsToUpdate: Record<string, any>) => {
    const keys = Object.keys(fieldsToUpdate).filter((k) => ALLOWED_COLUMNS.includes(k));

    const setClauses = keys.map((key, index) => `${key} = $${index + 1}`);
    setClauses.push(`updated_at = NOW()`);

    const values: any[] = keys.map((key) => fieldsToUpdate[key]);
    values.push(eventId);

    const query = `
        UPDATE events
        SET ${setClauses.join(', ')}
        WHERE id = $${values.length}
        RETURNING *;
    `;

    const result = await pool.query(query, values);
    return result.rows[0];
};

const deleteEventById = async (eventId: number) => {
    const result = await pool.query(
        `
            DELETE FROM events WHERE id = $1 RETURNING id;
        `,
        [eventId],
    );

    return result.rows[0] ?? null;
};

const hasConfirmedBookings = async (eventId: number): Promise<boolean> => {
    const result = await pool.query(
        `
            SELECT 1 FROM bookings WHERE event_id = $1 
            AND status = 'confirmed'
            LIMIT 1;
        `,
        [eventId],
    );

    return (result.rowCount ?? 0) > 0;
};

export const eventsRepository = {
    createEvent,
    getAllEvents,
    getSingleEvent,
    getConfirmedTicketsCount,
    findEventById,
    updateEvent,
    deleteEventById,
    hasConfirmedBookings,
};
