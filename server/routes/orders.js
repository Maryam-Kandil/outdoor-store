const express = require('express');
const ordersRouter = express.Router();
const ordersController = require('../controllers/ordersController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRole } = require('../middleware/authorizeRole');

ordersRouter.get(
    '/',
    authenticateToken,
    authorizeRole('admin'),
    ordersController.getAllOrders
);

ordersRouter.get(
    '/:id',
    authenticateToken,
    ordersController.getOrderById
);

ordersRouter.post(
    '/',
    authenticateToken,
    ordersController.createOrder
);

module.exports = ordersRouter;