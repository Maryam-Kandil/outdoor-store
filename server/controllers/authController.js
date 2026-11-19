const userModel = require('../models/userModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Register a new customer
const register = async (req, res) => {
    const {
        first_name,
        last_name,
        email,
        phone,
        password
    } = req.body || {};

    // Validate required fields
    if (
        typeof first_name !== 'string' ||
        !first_name.trim() ||
        typeof last_name !== 'string' ||
        !last_name.trim() ||
        typeof email !== 'string' ||
        !email.trim() ||
        typeof password !== 'string' ||
        password.length < 8
    ) {
        return res.status(400).json({
            error: 'First name, last name, valid email, and password of at least 8 characters are required'
        });
    }

    // Validate phone
    if (
        phone !== undefined &&
        phone !== null &&
        typeof phone !== 'string'
    ) {
        return res.status(400).json({
            error: 'Phone must be a string'
        });
    }

    if (!process.env.JWT_SECRET) {
        console.error('JWT_SECRET is missing');

        return res.status(500).json({
            error: 'Internal server error'
        });
    }

    const normalizedEmail = email.trim().toLowerCase();

    try {
        // Check whether the email is already registered
        const existingUser = await userModel.getUserForLogin(
            normalizedEmail
        );

        if (existingUser) {
            return res.status(409).json({
                error: 'Email is already registered'
            });
        }

        // Hash the password before storing it
        const passwordHash = await bcrypt.hash(password, 12);

        const user = await userModel.createUser({
            first_name: first_name.trim(),
            last_name: last_name.trim(),
            email: normalizedEmail,
            phone: phone?.trim() || null,
            passwordHash
        });

        return res.status(201).json({
            message: 'Registration successful',
            user
        });
    } catch (error) {
        // Handle duplicate email at database level
        if (error.code === '23505') {
            return res.status(409).json({
                error: 'Email is already registered'
            });
        }

        console.error(error);

        return res.status(500).json({
            error: 'Internal server error'
        });
    }
};

// Log in an existing user
const login = async (req, res) => {
    const { email, password } = req.body || {};

    if (
        typeof email !== 'string' ||
        !email.trim() ||
        typeof password !== 'string' ||
        !password
    ) {
        return res.status(400).json({
            error: 'Email and password are required'
        });
    }

    if (!process.env.JWT_SECRET) {
        console.error('JWT_SECRET is missing');

        return res.status(500).json({
            error: 'Internal server error'
        });
    }

    try {
        const user = await userModel.getUserForLogin(
            email.trim().toLowerCase()
        );

        // Use the same message for an unknown email or incorrect password
        if (!user) {
            return res.status(401).json({
                error: 'Invalid email or password'
            });
        }

        const passwordMatches = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                error: 'Invalid email or password'
            });
        }

        const token = jwt.sign(
            {
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                subject: String(user.id),
                expiresIn: '1h'
            }
        );

        return res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                first_name: user.first_name,
                last_name: user.last_name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            error: 'Internal server error'
        });
    }
};

module.exports = {
    login,
    register
};