const express = require('express');
const authRouter = express.Router();
const authController = require('../controllers/authController');

/**
 * @route   POST /api/auth/register
 * @desc    Register a new customer account
 * @access  Public
 */
authRouter.post('/register', authController.register);

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate an existing user and return a JWT token
 * @access  Public
 */
authRouter.post('/login', authController.login);

module.exports = authRouter;