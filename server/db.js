/**
 * @fileoverview Database Connection Module (PostgreSQL)
 * @description Configures and exports a PostgreSQL connection pool.
 */

const { Pool } = require('pg');
require('dotenv').config();

// PostgreSQL connection pool configuration.
const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

// Handle unexpected errors on idle client connections.
pool.on('error', (err) => {
    console.error(
        'Unexpected failure on idle PostgreSQL client:',
        err.message
    );
});

// Test database connectivity on server startup.
pool.query('SELECT NOW()', (err, res) => {
    if (err) {
        console.error('Database connection failed:', err.message);
    } else {
        console.log(
            'PostgreSQL connected successfully at:',
            res.rows[0].now
        );
    }
});

// Export query helper and pool instance.
module.exports = {
    query: (text, params) => pool.query(text, params),
    pool
};