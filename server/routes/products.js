const express = require('express');
const productsRouter = express.Router();
const productsController = require('../controllers/productsController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRole } = require('../middleware/authorizeRole');

productsRouter.get('/', productsController.getAllProducts);
productsRouter.get('/:id', productsController.getProductById);

productsRouter.post(
    '/',
    authenticateToken,
    authorizeRole('admin'),
    productsController.createProduct
);

productsRouter.patch(
    '/:id',
    authenticateToken,
    authorizeRole('admin'),
    productsController.updateProduct
);

productsRouter.delete(
    '/:id',
    authenticateToken,
    authorizeRole('admin'),
    productsController.deleteProduct
);

module.exports = productsRouter;