const express = require('express');
const usersRouter = express.Router();
const usersController = require('../controllers/usersController');


// Get all users
usersRouter.get('/', usersController.getAllUsers);

// Get a specific user by ID
usersRouter.get('/:id', usersController.getUserById);

// Create a new user
usersRouter.post('/', usersController.createUser);

module.exports = usersRouter;