const express = require('express');
const usersRouter = express.Router();
const usersController = require('../controllers/usersController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRole } = require('../middleware/authorizeRole');

// Get all users (admin only)
usersRouter.get(
    '/',
    authenticateToken,
    authorizeRole('admin'),
    usersController.getAllUsers
);

// Get a specific user by ID (own account or admin)
usersRouter.get(
    '/:id',
    authenticateToken,
    usersController.getUserById
);

// Update user information (own account or admin)
usersRouter.patch(
    '/:id',
    authenticateToken,
    usersController.updateUser
);

// Delete a user account (own account or admin)
usersRouter.delete(
    '/:id',
    authenticateToken,
    usersController.deleteUser
);

module.exports = usersRouter;