
const pool = require('../db');

// Get all products
const getAllProducts = async () => {
    const result = await pool.query(
        'SELECT * FROM products'
    );

    return result.rows;
};

// Get a product by ID with its category
const getProductById = async (id) => {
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
         WHERE products.id = $1`,
        [id]
    );

    return result.rows;
};

// Create a new product
const createProduct = async ({
    name,
    description,
    price,
    stock_quantity,
    image_url
}) => {
    const result = await pool.query(
        `INSERT INTO products
            (name, description, price, stock_quantity, image_url)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, name, description, price,
                   stock_quantity, image_url, created_at`,
        [name, description, price, stock_quantity, image_url]
    );

    return result.rows[0];
};

module.exports = {
    getAllProducts,
    getProductById,
    createProduct
};