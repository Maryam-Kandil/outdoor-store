
const express = require('express');
const ordersRouter = express.Router();
const ordersController = require('../controllers/ordersController');

// Get all orders with their items
ordersRouter.get('/', ordersController.getAllOrders);

// Get a specific order
ordersRouter.get('/:id', ordersController.getOrderById);

// Create a new order
ordersRouter.post('/', ordersController.createOrder);

module.exports = ordersRouter;