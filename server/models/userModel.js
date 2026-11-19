const db = require('../db');

// Get all users from the database
const getAllUsers = async () => {
    const result = await db.query(
        `SELECT id, first_name, last_name, email, phone, created_at
         FROM users
         ORDER BY id`
    );

    return result.rows;
};

// Get one user by ID
const getUserById = async (id) => {
    const result = await db.query(
        `SELECT id, first_name, last_name, email, phone, created_at
         FROM users
         WHERE id = $1`,
        [id]
    );

    return result.rows[0] || null;
};

// Create a new user
const createUser = async ({
    first_name,
    last_name,
    email,
    phone,
    passwordHash
}) => {
    const result = await db.query(
        `INSERT INTO users
         (first_name, last_name, email, phone, password_hash)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, first_name, last_name, email, phone, created_at`,
        [first_name, last_name, email, phone, passwordHash]
    );

    return result.rows[0];
};

// Get a user by email for authentication
const getUserForLogin = async (email) => {
    const result = await db.query(
        `SELECT id, first_name, last_name, email, password_hash, role
         FROM users
         WHERE LOWER(email) = LOWER($1)`,
        [email]
    );

    return result.rows[0] || null;
};

/**
 * Update user information.
 * Only provided fields will be updated.
 */
const updateUser = async (id, fields) => {
    const allowedFields = [
        'first_name',
        'last_name',
        'email',
        'phone'
    ];

    const updates = Object.entries(fields)
        .filter(([key, value]) =>
            allowedFields.includes(key) && value !== undefined
        );

    if (updates.length === 0) {
        return null;
    }

    const values = updates.map(([key, value]) => value);

    const setClause = updates
        .map(([key], index) => `${key} = $${index + 1}`)
        .join(', ');

    values.push(id);

    const result = await db.query(
        `UPDATE users
         SET ${setClause}
         WHERE id = $${values.length}
         RETURNING id, first_name, last_name, email, phone, created_at`,
        values
    );

    return result.rows[0] || null;
};

// Delete a user by ID.
const deleteUser = async (id) => {
    const result = await db.query(
        `DELETE FROM users
         WHERE id = $1
         RETURNING id, first_name, last_name, email`,
        [id]
    );

    return result.rows[0] || null;
};

module.exports = {
    getAllUsers,
    getUserById,
    createUser,
    getUserForLogin,
    updateUser,
    deleteUser
};