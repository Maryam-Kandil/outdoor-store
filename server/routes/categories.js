const express = require('express');
const categoriesRouter = express.Router();
const categoriesController = require('../controllers/categoriesController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRole } = require('../middleware/authorizeRole');

// Get all categories (Public)
categoriesRouter.get('/', categoriesController.getAllCategories);

// Get all products belonging to a category (Public)
categoriesRouter.get('/:id/products', categoriesController.getProductsByCategoryId);

// Create a new category (Admin only)
categoriesRouter.post(
    '/',
    authenticateToken,
    authorizeRole('admin'),
    categoriesController.createCategory
);

// Update an existing category (Admin only)
categoriesRouter.patch(
    '/:id',
    authenticateToken,
    authorizeRole('admin'),
    categoriesController.updateCategory
);

// Delete a category (Admin only)
categoriesRouter.delete(
    '/:id',
    authenticateToken,
    authorizeRole('admin'),
    categoriesController.deleteCategory
);

module.exports = categoriesRouter;