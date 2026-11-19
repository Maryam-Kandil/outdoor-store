const db = require('../db');

// Get all categories from the database.
const getAllCategories = async () => {
    const result = await db.query(
        `SELECT id, name, description, created_at
         FROM categories
         ORDER BY id DESC`
    );

    return result.rows;
};

// Get all products belonging to a specific category. 
const getProductsByCategoryId = async (id) => {
    const result = await db.query(
        `SELECT
            products.id AS product_id,
            products.name AS product_name,
            products.description,
            products.price,
            products.stock_quantity,
            products.image_url,
            categories.name AS category_name
         FROM products
         JOIN product_categories
            ON products.id = product_categories.product_id
         JOIN categories
            ON product_categories.category_id = categories.id
         WHERE product_categories.category_id = $1
         ORDER BY products.id DESC`,
        [id]
    );

    return result.rows;
};

// Create a new category.
const createCategory = async ({ name, description }) => {
    const result = await db.query(
        `INSERT INTO categories (name, description)
         VALUES ($1, $2)
         RETURNING id, name, description, created_at`,
        [name, description]
    );

    return result.rows[0];
};

/**
 * Update an existing category dynamically.
 * Only provided and allowed fields will be updated.
 */
const updateCategory = async (id, fields) => {
    const allowedFields = ['name', 'description'];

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
        `UPDATE categories
         SET ${setClause}
         WHERE id = $${values.length}
         RETURNING id, name, description, created_at`,
        values
    );

    return result.rows[0] || null;
};

/**
 * Delete a category by ID.
 * Related product-category associations are handled by the database.
 */
const deleteCategory = async (id) => {
    const result = await db.query(
        `DELETE FROM categories
         WHERE id = $1
         RETURNING id, name`,
        [id]
    );

    return result.rows[0] || null;
};

module.exports = {
    getAllCategories,
    getProductsByCategoryId,
    createCategory,
    updateCategory,
    deleteCategory
};