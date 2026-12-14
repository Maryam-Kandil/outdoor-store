const userModel = require('../models/userModel');

const POSITIVE_INT_REGEX = /^\d+$/;
const ALLOWED_USER_FIELDS = [
    'first_name',
    'last_name',
    'email',
    'phone'
];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isValidId = (id) => POSITIVE_INT_REGEX.test(id) && Number(id) > 0;

const canAccessUser = (req, targetId) =>
    req.user?.role === 'admin' || String(req.user?.id) === targetId;

const getAllUsers = async (req, res) => {
    try {
        const users = await userModel.getAllUsers();

        return res.json({
            success: true,
            users
        });
    } catch (error) {
        console.error('Get all users error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const getUserById = async (req, res) => {
    const { id } = req.params;

    if (!isValidId(id)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid user ID'
        });
    }

    // Only admins or the account owner can view this user
    if (!canAccessUser(req, id)) {
        return res.status(403).json({
            success: false,
            message: 'You do not have permission to access this user'
        });
    }

    try {
        const user = await userModel.getUserById(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        return res.json({
            success: true,
            user
        });
    } catch (error) {
        console.error('Get user error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const updateUser = async (req, res) => {
    const { id } = req.params;

    if (!isValidId(id)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid user ID'
        });
    }

    // Only admins or the account owner can update this user
    if (!canAccessUser(req, id)) {
        return res.status(403).json({
            success: false,
            message: 'You do not have permission to update this user'
        });
    }

    const fields = req.body || {};
    const providedFields = Object.keys(fields);

    if (
        providedFields.length === 0 ||
        providedFields.some((key) => !ALLOWED_USER_FIELDS.includes(key))
    ) {
        return res.status(400).json({
            success: false,
            message: 'Invalid or missing update fields'
        });
    }

    if (
        fields.first_name !== undefined &&
        (typeof fields.first_name !== 'string' || !fields.first_name.trim())
    ) {
        return res.status(400).json({
            success: false,
            message: 'First name must be a non-empty string'
        });
    }

    if (
        fields.last_name !== undefined &&
        (typeof fields.last_name !== 'string' || !fields.last_name.trim())
    ) {
        return res.status(400).json({
            success: false,
            message: 'Last name must be a non-empty string'
        });
    }

    if (
        fields.email !== undefined &&
        (typeof fields.email !== 'string' || !EMAIL_REGEX.test(fields.email.trim()))
    ) {
        return res.status(400).json({
            success: false,
            message: 'Invalid email address'
        });
    }

    if (
        fields.phone !== undefined &&
        fields.phone !== null &&
        typeof fields.phone !== 'string'
    ) {
        return res.status(400).json({
            success: false,
            message: 'Phone must be a string or null'
        });
    }

    const updates = { ...fields };

    if (updates.first_name !== undefined) updates.first_name = updates.first_name.trim();
    if (updates.last_name !== undefined) updates.last_name = updates.last_name.trim();
    if (updates.email !== undefined) updates.email = updates.email.trim().toLowerCase();
    if (updates.phone !== undefined) updates.phone = updates.phone?.trim() || null;

    try {
        const updatedUser = await userModel.updateUser(id, updates);

        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        if (updatedUser.noUpdates) {
            return res.status(400).json({
                success: false,
                message: 'At least one valid field is required'
            });
        }

        return res.json({
            success: true,
            message: 'User updated successfully',
            user: updatedUser
        });
    } catch (error) {
        console.error('Update user error:', error);

        if (error.code === '23505') {
            return res.status(409).json({
                success: false,
                message: 'Email is already registered'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const deleteUser = async (req, res) => {
    const { id } = req.params;

    if (!isValidId(id)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid user ID'
        });
    }

    // Only admins or the account owner can delete this account
    if (!canAccessUser(req, id)) {
        return res.status(403).json({
            success: false,
            message: 'You do not have permission to delete this user'
        });
    }

    try {
        const deletedUser = await userModel.deleteUser(id);

        if (!deletedUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        return res.json({
            success: true,
            message: 'User deleted successfully',
            user: deletedUser
        });
    } catch (error) {
        console.error('Delete user error:', error);

        if (error.code === '23503') {
            return res.status(409).json({
                success: false,
                message: 'Cannot delete user because related records exist'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

module.exports = {
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser
};