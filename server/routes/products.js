const express = require('express');
const productsRouter = express.Router();
const productsController = require('../controllers/productsController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRole } = require('../middleware/authorizeRole');

// Get all products
productsRouter.get(
    '/',
    productsController.getAllProducts
);

// Get a product by ID with its categories
productsRouter.get(
    '/:id',
    productsController.getProductById
);

// Create a product (admin only)
productsRouter.post(
    '/',
    authenticateToken,
    authorizeRole('admin'),
    productsController.createProduct
);

// Update a product (admin only)
productsRouter.patch(
    '/:id',
    authenticateToken,
    authorizeRole('admin'),
    productsController.updateProduct
);

// Delete a product (admin only)
productsRouter.delete(
    '/:id',
    authenticateToken,
    authorizeRole('admin'),
    productsController.deleteProduct
);

module.exports = productsRouter;