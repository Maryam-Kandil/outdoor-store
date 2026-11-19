const db = require('../db');

// Get all orders with their items
const getAllOrders = async () => {
    const result = await db.query(
        `SELECT
            orders.id AS order_id,
            orders.user_id,
            users.first_name,
            users.last_name,
            orders.created_at,
            orders.total_amount,
            orders.shipping_address,
            order_items.product_id,
            products.name AS product_name,
            order_items.quantity,
            order_items.unit_price
         FROM orders
         JOIN users
            ON orders.user_id = users.id
         JOIN order_items
            ON orders.id = order_items.order_id
         JOIN products
            ON order_items.product_id = products.id
         ORDER BY orders.id DESC`
    );

    return result.rows;
};

// Get a specific order with its items
const getOrderById = async (id) => {
    const result = await db.query(
        `SELECT
            orders.id AS order_id,
            orders.user_id,
            users.first_name,
            users.last_name,
            orders.created_at,
            orders.total_amount,
            orders.shipping_address,
            order_items.product_id,
            products.name AS product_name,
            order_items.quantity,
            order_items.unit_price
         FROM orders
         JOIN users
            ON orders.user_id = users.id
         JOIN order_items
            ON orders.id = order_items.order_id
         JOIN products
            ON order_items.product_id = products.id
         WHERE orders.id = $1
         ORDER BY order_items.id`,
        [id]
    );

    return result.rows;
};

/**
 * Create an order and update product stock.
 * All database operations use the same transaction.
 */
const createOrder = async ({ user_id, shipping_address, items }) => {
    const client = await db.pool.connect();

    try {
        await client.query('BEGIN');

        // Check that the user exists
        const userResult = await client.query(
            `SELECT id
             FROM users
             WHERE id = $1`,
            [user_id]
        );

        if (userResult.rows.length === 0) {
            throw new Error('USER_NOT_FOUND');
        }

        let totalAmount = 0;
        const orderItems = [];

        // Check each product and reserve its stock
        for (const item of items) {
            const productResult = await client.query(
                `SELECT id, name, price, stock_quantity
                 FROM products
                 WHERE id = $1
                 FOR UPDATE`,
                [item.product_id]
            );

            if (productResult.rows.length === 0) {
                throw new Error('PRODUCT_NOT_FOUND');
            }

            const product = productResult.rows[0];

            if (product.stock_quantity < item.quantity) {
                throw new Error('INSUFFICIENT_STOCK');
            }

            const unitPrice = Number(product.price);

            totalAmount += unitPrice * item.quantity;

            orderItems.push({
                product_id: product.id,
                product_name: product.name,
                quantity: item.quantity,
                unit_price: unitPrice
            });

            await client.query(
                `UPDATE products
                 SET stock_quantity = stock_quantity - $1
                 WHERE id = $2`,
                [item.quantity, item.product_id]
            );
        }

        // Create the main order
        const orderResult = await client.query(
            `INSERT INTO orders
                (user_id, total_amount, shipping_address)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [user_id, totalAmount, shipping_address]
        );

        const order = orderResult.rows[0];

        // Save each item belonging to this order
        for (const item of orderItems) {
            await client.query(
                `INSERT INTO order_items
                    (order_id, product_id, quantity, unit_price)
                 VALUES ($1, $2, $3, $4)`,
                [
                    order.id,
                    item.product_id,
                    item.quantity,
                    item.unit_price
                ]
            );
        }

        // Confirm all database changes
        await client.query('COMMIT');

        return {
            order,
            items: orderItems
        };

    } catch (error) {
        // Undo all changes if any operation fails
        try {
            await client.query('ROLLBACK');
        } catch (rollbackError) {
            console.error(
                'Transaction rollback failed:',
                rollbackError
            );
        }

        throw error;

    } finally {
        // Release the database connection
        client.release();
    }
};

module.exports = {
    getAllOrders,
    getOrderById,
    createOrder
};