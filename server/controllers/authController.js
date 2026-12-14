const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const register = async (req, res) => {
    const { first_name, last_name, email, phone, password } = req.body || {};

    if (
        typeof first_name !== 'string' ||
        !first_name.trim() ||
        typeof last_name !== 'string' ||
        !last_name.trim() ||
        typeof email !== 'string' ||
        !EMAIL_REGEX.test(email.trim()) ||
        typeof password !== 'string' ||
        password.trim().length === 0 ||
        password.length < 8
    ) {
        return res.status(400).json({
            success: false,
            message: 'First name, last name, valid email, and password of at least 8 characters are required'
        });
    }

    if (phone !== undefined && phone !== null && typeof phone !== 'string') {
        return res.status(400).json({
            success: false,
            message: 'Phone must be a string'
        });
    }

    const normalizedEmail = email.trim().toLowerCase();

    try {
        const existingUser = await userModel.getUserForLogin(normalizedEmail);
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'Email is already registered'
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const user = await userModel.createUser({
            first_name: first_name.trim(),
            last_name: last_name.trim(),
            email: normalizedEmail,
            phone: phone?.trim() || null,
            passwordHash
        });

        return res.status(201).json({
            success: true,
            message: 'Registration successful',
            user
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                success: false,
                message: 'Email is already registered'
            });
        }

        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const login = async (req, res) => {
    const { email, password } = req.body || {};

    if (
        typeof email !== 'string' ||
        !email.trim() ||
        typeof password !== 'string' ||
        !password
    ) {
        return res.status(400).json({
            success: false,
            message: 'Email and password are required'
        });
    }

    try {
        const user = await userModel.getUserForLogin(email.trim().toLowerCase());

        // Generic error avoids leaking whether the email exists
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const passwordMatches = await bcrypt.compare(password, user.password_hash);
        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const token = jwt.sign(
            { role: user.role },
            process.env.JWT_SECRET,
            { subject: String(user.id), expiresIn: '1h' }
        );

        return res.status(200).json({
            success: true,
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
            success: false,
            message: 'Internal server error'
        });
    }
};

module.exports = {
    login,
    register
};