const orderModel = require('../models/orderModel');

// Get all orders with their items (Admin only)
const getAllOrders = async (req, res) => {
    try {
        const orders = await orderModel.getAllOrders();
        return res.json(orders);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            error: 'Internal server error'
        });
    }
};

// Get a specific order
const getOrderById = async (req, res) => {
    const id = req.params.id;

    if (!/^\d+$/.test(id) || Number(id) <= 0) {
        return res.status(400).json({
            error: 'Invalid order ID'
        });
    }

    try {
        const order = await orderModel.getOrderById(id);

        if (order.length === 0) {
            return res.status(404).json({
                error: 'Order not found'
            });
        }

        // Customers can only view their own orders.
        // Admins can view any order.
        if (
            req.user.role !== 'admin' &&
            String(order[0].user_id) !== String(req.user.id)
        ) {
            return res.status(403).json({
                error: 'You are not allowed to view this order'
            });
        }

        return res.json(order);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            error: 'Internal server error'
        });
    }
};

// Create a new order for the authenticated user
const createOrder = async (req, res) => {
    const { shipping_address, items } = req.body || {};

    // Get the user ID from the authenticated token.
    const user_id = Number(req.user.id);

    if (!Number.isSafeInteger(user_id) || user_id <= 0) {
        return res.status(401).json({
            error: 'Invalid authenticated user'
        });
    }

    // Validate shipping address
    if (
        typeof shipping_address !== 'string' ||
        shipping_address.trim().length === 0
    ) {
        return res.status(400).json({
            error: 'Shipping address is required'
        });
    }

    // Validate items array
    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            error: 'At least one order item is required'
        });
    }

    // Validate each item
    for (const item of items) {
        if (
            !item ||
            !Number.isSafeInteger(item.product_id) ||
            item.product_id <= 0 ||
            !Number.isSafeInteger(item.quantity) ||
            item.quantity <= 0
        ) {
            return res.status(400).json({
                error: 'Each item must have a valid product ID and positive quantity'
            });
        }
    }

    // Combine repeated product IDs
    const combinedItems = new Map();

    for (const item of items) {
        const currentQuantity =
            combinedItems.get(item.product_id) || 0;

        const newQuantity = currentQuantity + item.quantity;

        if (!Number.isSafeInteger(newQuantity)) {
            return res.status(400).json({
                error: 'Invalid item quantity'
            });
        }

        combinedItems.set(item.product_id, newQuantity);
    }

    const normalizedItems = Array.from(
        combinedItems,
        ([product_id, quantity]) => ({ product_id, quantity })
    );

    try {
        const result = await orderModel.createOrder({
            user_id,
            shipping_address: shipping_address.trim(),
            items: normalizedItems
        });

        return res.status(201).json({
            message: 'Order created successfully',
            order: result.order,
            items: result.items
        });
    } catch (error) {
        if (error.message === 'USER_NOT_FOUND') {
            return res.status(404).json({
                error: 'User not found'
            });
        }

        if (error.message === 'PRODUCT_NOT_FOUND') {
            return res.status(404).json({
                error: 'Product not found'
            });
        }

        if (error.message === 'INSUFFICIENT_STOCK') {
            return res.status(409).json({
                error: 'Insufficient stock'
            });
        }

        console.error(error);

        return res.status(500).json({
            error: 'Internal server error'
        });
    }
};

module.exports = {
    getAllOrders,
    getOrderById,
    createOrder
};