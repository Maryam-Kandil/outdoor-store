const pool = require('../db');

// Get all users from the database
const getAllUsers = async () => {
    const result = await pool.query(
        `SELECT id, first_name, last_name, email, phone, created_at
         FROM users`
    );

    return result.rows;
};

// Get one user by ID
const getUserById = async (id) => {
    const result = await pool.query(
        `SELECT id, first_name, last_name, email, phone, created_at
         FROM users
         WHERE id = $1`,
        [id]
    );

    return result.rows[0];
};

// Create a new user
const createUser = async ({
    first_name,
    last_name,
    email,
    phone,
    passwordHash
}) => {
    const result = await pool.query(
        `INSERT INTO users
        (first_name, last_name, email, phone, password_hash)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, first_name, last_name, email, phone, created_at`,
        [first_name, last_name, email, phone, passwordHash]
    );

    return result.rows[0];
};

// Get a user by email for login
const getUserForLogin = async (email) => {
    const result = await pool.query(
        `SELECT id, first_name, last_name, email, password_hash, role
         FROM users
         WHERE LOWER(email) = LOWER($1)`,
        [email]
    );

    return result.rows[0];
};

module.exports = {
    getAllUsers,
    getUserById,
    createUser,
    getUserForLogin
};