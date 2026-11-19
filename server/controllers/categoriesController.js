const categoryModel = require('../models/categoryModel');

// Get all categories
const getAllCategories = async (req, res) => {
    try {
        const categories = await categoryModel.getAllCategories();
        return res.json(categories);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            error: 'Internal server error'
        });
    }
};

// Get all products belonging to a category
const getProductsByCategoryId = async (req, res) => {
    const id = req.params.id;

    if (!/^\d+$/.test(id) || Number(id) <= 0) {
        return res.status(400).json({
            error: 'Invalid category ID'
        });
    }

    try {
        const products = await categoryModel.getProductsByCategoryId(id);

        // Check whether the category exists
        const categories = await categoryModel.getAllCategories();
        const categoryExists = categories.some(
            category => String(category.id) === id
        );

        if (!categoryExists) {
            return res.status(404).json({
                error: 'Category not found'
            });
        }

        return res.json(products);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            error: 'Internal server error'
        });
    }
};

// Create a new category (Admin only)
const createCategory = async (req, res) => {
    const { name, description } = req.body || {};

    if (typeof name !== 'string' || name.trim().length === 0) {
        return res.status(400).json({
            error: 'Category name is required'
        });
    }

    if (
        description !== undefined &&
        description !== null &&
        typeof description !== 'string'
    ) {
        return res.status(400).json({
            error: 'Invalid category description'
        });
    }

    try {
        const category = await categoryModel.createCategory({
            name: name.trim(),
            description: description?.trim() || null
        });

        return res.status(201).json({
            message: 'Category created successfully',
            category
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                error: 'Category already exists'
            });
        }

        console.error(error);
        return res.status(500).json({
            error: 'Internal server error'
        });
    }
};

// Update an existing category (Admin only)
const updateCategory = async (req, res) => {
    const id = req.params.id;

    if (!/^\d+$/.test(id) || Number(id) <= 0) {
        return res.status(400).json({
            error: 'Invalid category ID'
        });
    }

    const { name, description } = req.body || {};
    const fields = {};

    if (name !== undefined) {
        if (typeof name !== 'string' || name.trim().length === 0) {
            return res.status(400).json({
                error: 'Invalid category name'
            });
        }
        fields.name = name.trim();
    }

    if (description !== undefined) {
        if (description !== null && typeof description !== 'string') {
            return res.status(400).json({
                error: 'Invalid category description'
            });
        }
        fields.description = description?.trim() || null;
    }

    if (Object.keys(fields).length === 0) {
        return res.status(400).json({
            error: 'At least one valid field is required'
        });
    }

    // Reject unsupported fields
    const allowedFields = ['name', 'description'];
    const unsupportedFields = Object.keys(req.body || {}).filter(
        key => !allowedFields.includes(key)
    );

    if (unsupportedFields.length > 0) {
        return res.status(400).json({
            error: 'Unsupported fields',
            fields: unsupportedFields
        });
    }

    try {
        const category = await categoryModel.updateCategory(id, fields);

        if (!category) {
            return res.status(404).json({
                error: 'Category not found'
            });
        }

        return res.json({
            message: 'Category updated successfully',
            category
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                error: 'Category name already exists'
            });
        }

        console.error(error);
        return res.status(500).json({
            error: 'Internal server error'
        });
    }
};

// Delete a category (Admin only)
const deleteCategory = async (req, res) => {
    const id = req.params.id;

    if (!/^\d+$/.test(id) || Number(id) <= 0) {
        return res.status(400).json({
            error: 'Invalid category ID'
        });
    }

    try {
        const category = await categoryModel.deleteCategory(id);

        if (!category) {
            return res.status(404).json({
                error: 'Category not found'
            });
        }

        return res.json({
            message: 'Category deleted successfully',
            category
        });
    } catch (error) {
        if (error.code === '23503') {
            return res.status(409).json({
                error: 'Cannot delete category because it is still referenced by other records'
            });
        }

        console.error(error);
        return res.status(500).json({
            error: 'Internal server error'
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