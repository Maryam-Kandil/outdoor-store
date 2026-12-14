const categoryModel = require('../models/categoryModel');

const ALLOWED_FIELDS = ['name', 'description'];
const POSITIVE_INT_REGEX = /^\d+$/;

const isValidId = (id) => POSITIVE_INT_REGEX.test(id) && Number(id) > 0;

const getAllCategories = async (req, res) => {
    try {
        const categories = await categoryModel.getAllCategories();

        return res.json({
            success: true,
            categories
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const getProductsByCategoryId = async (req, res) => {
    const { id } = req.params;

    if (!isValidId(id)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid category ID'
        });
    }

    try {
        const category = await categoryModel.getCategoryById(id);
        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found'
            });
        }

        const products = await categoryModel.getProductsByCategoryId(id);

        return res.json({
            success: true,
            products
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const createCategory = async (req, res) => {
    const { name, description } = req.body || {};

    if (typeof name !== 'string' || name.trim().length === 0) {
        return res.status(400).json({
            success: false,
            message: 'Category name is required'
        });
    }

    if (description !== undefined && description !== null && typeof description !== 'string') {
        return res.status(400).json({
            success: false,
            message: 'Invalid category description'
        });
    }

    try {
        const category = await categoryModel.createCategory({
            name: name.trim(),
            description: description?.trim() || null
        });

        return res.status(201).json({
            success: true,
            message: 'Category created successfully',
            category
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                success: false,
                message: 'Category already exists'
            });
        }

        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const updateCategory = async (req, res) => {
    const { id } = req.params;

    if (!isValidId(id)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid category ID'
        });
    }

    const body = req.body || {};
    const unsupportedFields = Object.keys(body).filter((key) => !ALLOWED_FIELDS.includes(key));

    if (unsupportedFields.length > 0) {
        return res.status(400).json({
            success: false,
            message: 'Unsupported fields',
            fields: unsupportedFields
        });
    }

    const { name, description } = body;
    const fields = {};

    if (name !== undefined) {
        if (typeof name !== 'string' || name.trim().length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid category name'
            });
        }
        fields.name = name.trim();
    }

    if (description !== undefined) {
        if (description !== null && typeof description !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'Invalid category description'
            });
        }
        fields.description = description?.trim() || null;
    }

    if (Object.keys(fields).length === 0) {
        return res.status(400).json({
            success: false,
            message: 'At least one valid field is required'
        });
    }

    try {
        const category = await categoryModel.updateCategory(id, fields);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found'
            });
        }

        return res.json({
            success: true,
            message: 'Category updated successfully',
            category
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                success: false,
                message: 'Category name already exists'
            });
        }

        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const deleteCategory = async (req, res) => {
    const { id } = req.params;

    if (!isValidId(id)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid category ID'
        });
    }

    try {
        const category = await categoryModel.deleteCategory(id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found'
            });
        }

        return res.json({
            success: true,
            message: 'Category deleted successfully',
            category
        });
    } catch (error) {
        if (error.code === '23503') {
            return res.status(409).json({
                success: false,
                message: 'Cannot delete category because it is still referenced by other records'
            });
        }

        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

module.exports = {
    getAllCategories,
    getProductsByCategoryId,
    createCategory,
    updateCategory,
    deleteCategory
};