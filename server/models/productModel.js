const db = require('../db');

const ALLOWED_PRODUCT_UPDATE_FIELDS = [
    'name',
    'description',
    'price',
    'stock_quantity',
    'image_url'
];

const getAllProducts = async () => {
    const result = await db.query(
        `SELECT id, name, description, price, stock_quantity, image_url, created_at
         FROM products
         ORDER BY id DESC`
    );

    return result.rows;
};

const getProductById = async (id) => {
    const result = await db.query(
        `SELECT
            p.id AS product_id,
            p.name AS product_name,
            p.description,
            p.price,
            p.stock_quantity,
            p.image_url,
            p.created_at,
            COALESCE(
                json_agg(
                    json_build_object('id', c.id, 'name', c.name)
                ) FILTER (WHERE c.id IS NOT NULL),
                '[]'
            ) AS categories
         FROM products p
         LEFT JOIN product_categories pc ON p.id = pc.product_id
         LEFT JOIN categories c ON pc.category_id = c.id
         WHERE p.id = $1
         GROUP BY p.id`,
        [id]
    );

    return result.rows[0] || null;
};

const createProduct = async ({ name, description, price, stock_quantity, image_url }) => {
    const result = await db.query(
        `INSERT INTO products (name, description, price, stock_quantity, image_url)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, name, description, price, stock_quantity, image_url, created_at`,
        [name, description, price, stock_quantity, image_url]
    );

    return result.rows[0];
};

const updateProduct = async (id, fields) => {
    const updates = Object.entries(fields)
        .filter(([key, value]) =>
            ALLOWED_PRODUCT_UPDATE_FIELDS.includes(key) && value !== undefined
        );

    if (updates.length === 0) {
        return { noUpdates: true };
    }

    const setClause = updates
        .map(([key], index) => `${key} = $${index + 1}`)
        .join(', ');

    const values = updates.map(([, value]) => value);
    values.push(id);

    const result = await db.query(
        `UPDATE products
         SET ${setClause}
         WHERE id = $${values.length}
         RETURNING id, name, description, price, stock_quantity, image_url, created_at`,
        values
    );

    return result.rows[0] || null;
};

const deleteProduct = async (id) => {
    const result = await db.query(
        `DELETE FROM products
         WHERE id = $1
         RETURNING id, name`,
        [id]
    );

    return result.rows[0] || null;
};

module.exports = {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
};