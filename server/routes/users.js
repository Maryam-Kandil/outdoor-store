const express = require('express');
const usersRouter = express.Router();
const usersController = require('../controllers/usersController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRole } = require('../middleware/authorizeRole');

usersRouter.get(
    '/',
    authenticateToken,
    authorizeRole('admin'),
    usersController.getAllUsers
);

usersRouter.get(
    '/:id',
    authenticateToken,
    usersController.getUserById
);

usersRouter.patch(
    '/:id',
    authenticateToken,
    usersController.updateUser
);

usersRouter.delete(
    '/:id',
    authenticateToken,
    usersController.deleteUser
);

module.exports = usersRouter;