const db = require('../db');

const ALLOWED_UPDATE_FIELDS = [
    'first_name',
    'last_name',
    'email',
    'phone'
];

const getAllUsers = async () => {
    const result = await db.query(
        `SELECT id, first_name, last_name, email, phone, created_at
         FROM users
         ORDER BY id`
    );

    return result.rows;
};

const getUserById = async (id) => {
    const result = await db.query(
        `SELECT id, first_name, last_name, email, phone, created_at
         FROM users
         WHERE id = $1`,
        [id]
    );

    return result.rows[0] || null;
};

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

const getUserForLogin = async (email) => {
    const result = await db.query(
        `SELECT id, first_name, last_name, email, password_hash, role
         FROM users
         WHERE LOWER(email) = LOWER($1)`,
        [email]
    );

    return result.rows[0] || null;
};

const updateUser = async (id, fields) => {
    const updates = Object.entries(fields)
        .filter(([key, value]) =>
            ALLOWED_UPDATE_FIELDS.includes(key) && value !== undefined
        )
        .map(([key, value]) => {
            if (key === 'email' && typeof value === 'string') {
                return [key, value.trim().toLowerCase()];
            }

            return [key, value];
        });

    if (updates.length === 0) {
        return { noUpdates: true };
    }

    const setClause = updates
        .map(([key], index) => `${key} = $${index + 1}`)
        .join(', ');

    const values = updates.map(([, value]) => value);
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