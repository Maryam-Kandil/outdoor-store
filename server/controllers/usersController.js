const userModel = require('../models/userModel');

// Get all users
const getAllUsers = async (req, res) => {
    try {
        const users = await userModel.getAllUsers();

        return res.json(users);

    } catch (error) {
        console.error('Get all users error:', error);

        return res.status(500).json({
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

    // Customers can only access their own data
    if (
        req.user.role !== 'admin' &&
        String(req.user.id) !== id
    ) {
        return res.status(403).json({
            error: 'You do not have permission to access this user'
        });
    }

    try {
        const user = await userModel.getUserById(id);

        if (!user) {
            return res.status(404).json({
                error: 'User not found'
            });
        }

        return res.json(user);

    } catch (error) {
        console.error('Get user error:', error);

        return res.status(500).json({
            error: 'Internal server error'
        });
    }
};

// Update user information
const updateUser = async (req, res) => {
    const id = req.params.id;

    if (!/^\d+$/.test(id) || Number(id) <= 0) {
        return res.status(400).json({
            error: 'Invalid user ID'
        });
    }

    // Customers can only update their own data
    if (
        req.user.role !== 'admin' &&
        String(req.user.id) !== id
    ) {
        return res.status(403).json({
            error: 'You do not have permission to update this user'
        });
    }

    const fields = req.body || {};

    const allowedFields = [
        'first_name',
        'last_name',
        'email',
        'phone'
    ];

    const providedFields = Object.keys(fields);

    // Reject unsupported fields
    if (
        providedFields.length === 0 ||
        providedFields.some(key => !allowedFields.includes(key))
    ) {
        return res.status(400).json({
            error: 'Invalid or missing update fields'
        });
    }

    // Validate first name
    if (
        fields.first_name !== undefined &&
        (typeof fields.first_name !== 'string' ||
         !fields.first_name.trim())
    ) {
        return res.status(400).json({
            error: 'First name must be a non-empty string'
        });
    }

    // Validate last name
    if (
        fields.last_name !== undefined &&
        (typeof fields.last_name !== 'string' ||
         !fields.last_name.trim())
    ) {
        return res.status(400).json({
            error: 'Last name must be a non-empty string'
        });
    }

    // Validate email
    if (
        fields.email !== undefined &&
        (
            typeof fields.email !== 'string' ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())
        )
    ) {
        return res.status(400).json({
            error: 'Invalid email address'
        });
    }

    // Validate phone
    if (
        fields.phone !== undefined &&
        fields.phone !== null &&
        typeof fields.phone !== 'string'
    ) {
        return res.status(400).json({
            error: 'Phone must be a string or null'
        });
    }

    // Normalize input values
    const updates = {
        ...fields
    };

    if (updates.first_name !== undefined) {
        updates.first_name = updates.first_name.trim();
    }

    if (updates.last_name !== undefined) {
        updates.last_name = updates.last_name.trim();
    }

    if (updates.email !== undefined) {
        updates.email = updates.email.trim().toLowerCase();
    }

    if (updates.phone !== undefined) {
        updates.phone = updates.phone?.trim() || null;
    }

    try {
        const updatedUser = await userModel.updateUser(id, updates);

        if (!updatedUser) {
            return res.status(404).json({
                error: 'User not found'
            });
        }

        return res.json({
            message: 'User updated successfully',
            user: updatedUser
        });

    } catch (error) {
        console.error('Update user error:', error);

        if (error.code === '23505') {
            return res.status(409).json({
                error: 'Email is already registered'
            });
        }

        return res.status(500).json({
            error: 'Internal server error'
        });
    }
};

// Delete a user account
const deleteUser = async (req, res) => {
    const id = req.params.id;

    if (!/^\d+$/.test(id) || Number(id) <= 0) {
        return res.status(400).json({
            error: 'Invalid user ID'
        });
    }

    // Customers can only delete their own account.
    // Admins can delete any account.
    if (
        req.user.role !== 'admin' &&
        String(req.user.id) !== id
    ) {
        return res.status(403).json({
            error: 'You do not have permission to delete this user'
        });
    }

    try {
        const deletedUser = await userModel.deleteUser(id);

        if (!deletedUser) {
            return res.status(404).json({
                error: 'User not found'
            });
        }

        return res.json({
            message: 'User deleted successfully',
            user: deletedUser
        });

    } catch (error) {
        console.error('Delete user error:', error);

        if (error.code === '23503') {
            return res.status(409).json({
                error: 'Cannot delete user because related records exist'
            });
        }

        return res.status(500).json({
            error: 'Internal server error'
        });
    }
};

module.exports = {
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser
};