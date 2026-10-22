const express = require('express');
const authRouter = express.Router();
const authController = require('../controllers/authController');

// Log in an existing user
authRouter.post('/login', authController.login);
authRouter.post('/register', authController.register);
module.exports = authRouter;