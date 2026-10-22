
const express = require('express');
const productsRouter = express.Router();
const productsController = require('../controllers/productsController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRole } = require('../middleware/authorizeRole');

// Get all products
productsRouter.get('/', productsController.getAllProducts);

// Get a product by ID with its category
productsRouter.get('/:id', productsController.getProductById);

// Create a product (admin only)
productsRouter.post(
    '/',
    authenticateToken,
    authorizeRole('admin'),
    productsController.createProduct
);

module.exports = productsRouter;