
const categoryModel = require('../models/categoryModel');

// Get all categories
const getAllCategories = async (req, res) => {
    try {
        const categories = await categoryModel.getAllCategories();
        res.json(categories);
    } catch (error) {
        console.error(error);
        res.status(500).json({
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

        if (products.length === 0) {
            return res.status(404).json({
                error: 'Category not found or has no products'
            });
        }

        res.json(products);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: 'Internal server error'
        });
    }
};

module.exports = {
    getAllCategories,
    getProductsByCategoryId
};