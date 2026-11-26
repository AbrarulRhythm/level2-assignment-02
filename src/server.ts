import app from './app';
import { intiDB } from './config/db';
import config from './config/env';

const main = async () => {
    // Database
    intiDB();

    app.listen(config.port, () => {
        console.log(`The server is running on the port: ${config.port}`);
    });
};

main();
