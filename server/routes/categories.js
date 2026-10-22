
const express = require('express');
const categoriesRouter = express.Router();
const categoriesController = require('../controllers/categoriesController');

// Get all categories
categoriesRouter.get('/', categoriesController.getAllCategories);

// Get all products belonging to a category
categoriesRouter.get('/:id/products', categoriesController.getProductsByCategoryId);

module.exports = categoriesRouter;