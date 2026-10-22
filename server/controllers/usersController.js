const userModel = require('../models/userModel');
const bcrypt = require('bcryptjs');

// Get all users
const getAllUsers = async (req, res) => {
    try {
        const users = await userModel.getAllUsers();
        res.json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: 'Internal server error'
        });
    }
};

// Get a specific user
const getUserById = async (req, res) => {
    const id = req.params.id;

    if (!/^\d+$/.test(id) || Number(id) <= 0) {
        return res.status(400).json({
            error: 'Invalid user ID'
        });
    }

    try {
        const user = await userModel.getUserById(id);

        if (!user) {
            return res.status(404).json({
                error: 'User not found'
            });
        }

        res.json(user);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: 'Internal server error'
        });
    }
};

// Create a new user
const createUser = async (req, res) => {
    const { first_name, last_name, email, phone, password } = req.body;

    if (
        !first_name ||
        !last_name ||
        !email ||
        typeof password !== 'string' ||
        password.length < 8
    ) {
        return res.status(400).json({
            error: 'First name, last name, email, and a password of at least 8 characters are required'
        });
    }

    try {
        const passwordHash = await bcrypt.hash(password, 10);

        const user = await userModel.createUser({
            first_name,
            last_name,
            email,
            phone,
            passwordHash
        });

        res.status(201).json(user);
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                error: 'Email already exists'
            });
        }

        console.error(error);
        res.status(500).json({
            error: 'Internal server error'
        });
    }
};

module.exports = {
    getAllUsers,
    getUserById,
    createUser
};