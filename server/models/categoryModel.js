
const pool = require('../db');

// Get all categories
const getAllCategories = async () => {
    const result = await pool.query(
        'SELECT * FROM categories'
    );

    return result.rows;
};

// Get all products belonging to a category
const getProductsByCategoryId = async (id) => {
    const result = await pool.query(
        `SELECT
            products.name AS product_name,
            products.price,
            categories.name AS category_name
         FROM products
         JOIN product_categories
            ON products.id = product_categories.product_id
         JOIN categories
            ON product_categories.category_id = categories.id
         WHERE product_categories.category_id = $1`,
        [id]
    );

    return result.rows;
};

module.exports = {
    getAllCategories,
    getProductsByCategoryId
};