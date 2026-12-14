const { Pool } = require('pg');

if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is missing in environment variables');
}

const useSSL =
    process.env.NODE_ENV === 'production' &&
    process.env.DB_SSL !== 'false';

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ...(useSSL && { ssl: { rejectUnauthorized: true } })
});

pool.on('error', (err) => {
    console.error('Idle PostgreSQL client error:', err.message);
});

const connectDB = async () => {
    try {
        await pool.query('SELECT 1');
        console.log('PostgreSQL connected successfully');
    } catch (err) {
        console.error('Database connection failed:', err.message);
        throw err;
    }
};

module.exports = {
    query: (text, params) => pool.query(text, params),
    connectDB,
    pool
};