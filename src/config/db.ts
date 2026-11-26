import { Pool } from 'pg';
import config from './env';

export const pool = new Pool({
    connectionString: config.database_url,
});

export const intiDB = async () => {
    try {
        console.log('Database connected!!');
    } catch (error) {
        console.log(error);
    }
};
