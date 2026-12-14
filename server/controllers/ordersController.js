const orderModel = require('../models/orderModel');

const POSITIVE_INT_REGEX = /^\d+$/;

const getAllOrders = async (req, res) => {
    try {
        const orders = await orderModel.getAllOrders();

        return res.json({
            success: true,
            orders
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const getOrderById = async (req, res) => {
    const { id } = req.params;

    if (!POSITIVE_INT_REGEX.test(id) || Number(id) <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid order ID'
        });
    }

    try {
        const order = await orderModel.getOrderById(id);

        if (!order || order.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Only admins or the order owner can access order details
        if (
            req.user?.role !== 'admin' &&
            String(order[0].user_id) !== String(req.user?.id)
        ) {
            return res.status(403).json({
                success: false,
                message: 'You are not allowed to view this order'
            });
        }

        return res.json({
            success: true,
            order
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const createOrder = async (req, res) => {
    const { shipping_address, items } = req.body || {};
    const user_id = Number(req.user?.id);

    if (!Number.isSafeInteger(user_id) || user_id <= 0) {
        return res.status(401).json({
            success: false,
            message: 'Invalid authenticated user'
        });
    }

    if (typeof shipping_address !== 'string' || shipping_address.trim().length === 0) {
        return res.status(400).json({
            success: false,
            message: 'Shipping address is required'
        });
    }

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            success: false,
            message: 'At least one order item is required'
        });
    }

    for (const item of items) {
        if (
            !item ||
            !Number.isSafeInteger(item.product_id) ||
            item.product_id <= 0 ||
            !Number.isSafeInteger(item.quantity) ||
            item.quantity <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'Each item must have a valid product ID and positive quantity'
            });
        }
    }

    const combinedItems = new Map();

    for (const item of items) {
        const nextQuantity = (combinedItems.get(item.product_id) || 0) + item.quantity;

        if (!Number.isSafeInteger(nextQuantity)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid item quantity'
            });
        }

        combinedItems.set(item.product_id, nextQuantity);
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
            success: true,
            message: 'Order created successfully',
            order: result.order,
            items: result.items
        });
    } catch (error) {
        if (error.message === 'EMPTY_ORDER_ITEMS' || error.message === 'INVALID_QUANTITY') {
            return res.status(400).json({
                success: false,
                message: 'Invalid order items'
            });
        }

        if (error.message === 'USER_NOT_FOUND') {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        if (error.message === 'PRODUCT_NOT_FOUND') {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        if (error.message === 'INSUFFICIENT_STOCK') {
            return res.status(409).json({
                success: false,
                message: 'Insufficient stock'
            });
        }

        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

module.exports = {
    getAllOrders,
    getOrderById,
    createOrder
};