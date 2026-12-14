const express = require('express');
const categoriesRouter = express.Router();
const categoriesController = require('../controllers/categoriesController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRole } = require('../middleware/authorizeRole');

categoriesRouter.get('/', categoriesController.getAllCategories);
categoriesRouter.get('/:id/products', categoriesController.getProductsByCategoryId);

categoriesRouter.post(
    '/',
    authenticateToken,
    authorizeRole('admin'),
    categoriesController.createCategory
);

categoriesRouter.patch(
    '/:id',
    authenticateToken,
    authorizeRole('admin'),
    categoriesController.updateCategory
);

categoriesRouter.delete(
    '/:id',
    authenticateToken,
    authorizeRole('admin'),
    categoriesController.deleteCategory
);

module.exports = categoriesRouter;