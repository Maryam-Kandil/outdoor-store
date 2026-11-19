const express = require('express');
const ordersRouter = express.Router();
const ordersController = require('../controllers/ordersController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRole } = require('../middleware/authorizeRole');

// Get all orders with their items (Admin only)
ordersRouter.get(
    '/',
    authenticateToken,
    authorizeRole('admin'),
    ordersController.getAllOrders
);

// Get a specific order (Authenticated users - controller handles ownership validation)
ordersRouter.get(
    '/:id',
    authenticateToken,
    ordersController.getOrderById
);

// Create a new order (Authenticated users)
ordersRouter.post(
    '/',
    authenticateToken,
    ordersController.createOrder
);

module.exports = ordersRouter;