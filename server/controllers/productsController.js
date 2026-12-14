const productModel = require('../models/productModel');

const POSITIVE_INT_REGEX = /^\d+$/;

const ALLOWED_PRODUCT_FIELDS = [
    'name',
    'description',
    'price',
    'stock_quantity',
    'image_url'
];

const isValidNumber = (value) =>
    (typeof value === 'number' || typeof value === 'string') &&
    String(value).trim() !== '' &&
    Number.isFinite(Number(value));

const isValidId = (id) => POSITIVE_INT_REGEX.test(id) && Number(id) > 0;

const getAllProducts = async (req, res) => {
    try {
        const products = await productModel.getAllProducts();

        return res.json({
            success: true,
            products
        });
    } catch (error) {
        console.error('Get all products error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const getProductById = async (req, res) => {
    const { id } = req.params;

    if (!isValidId(id)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid product ID'
        });
    }

    try {
        const product = await productModel.getProductById(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        return res.json({
            success: true,
            product
        });
    } catch (error) {
        console.error('Get product error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const createProduct = async (req, res) => {
    const { name, description, price, stock_quantity, image_url } = req.body || {};

    if (
        typeof name !== 'string' ||
        !name.trim() ||
        typeof description !== 'string' ||
        !description.trim() ||
        !isValidNumber(price) ||
        Number(price) <= 0 ||
        !isValidNumber(stock_quantity) ||
        !Number.isSafeInteger(Number(stock_quantity)) ||
        Number(stock_quantity) < 0 ||
        (image_url !== undefined && image_url !== null && typeof image_url !== 'string')
    ) {
        return res.status(400).json({
            success: false,
            message: 'Invalid product data'
        });
    }

    try {
        const product = await productModel.createProduct({
            name: name.trim(),
            description: description.trim(),
            price: Number(price),
            stock_quantity: Number(stock_quantity),
            image_url: image_url?.trim() || null
        });

        return res.status(201).json({
            success: true,
            message: 'Product created successfully',
            product
        });
    } catch (error) {
        console.error('Create product error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const updateProduct = async (req, res) => {
    const { id } = req.params;

    if (!isValidId(id)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid product ID'
        });
    }

    const fields = req.body || {};
    const providedFields = Object.keys(fields);

    if (providedFields.length === 0 || providedFields.some((key) => !ALLOWED_PRODUCT_FIELDS.includes(key))) {
        return res.status(400).json({
            success: false,
            message: 'Invalid or missing update fields'
        });
    }

    if (fields.name !== undefined && (typeof fields.name !== 'string' || !fields.name.trim())) {
        return res.status(400).json({
            success: false,
            message: 'Product name must be a non-empty string'
        });
    }

    if (fields.description !== undefined && (typeof fields.description !== 'string' || !fields.description.trim())) {
        return res.status(400).json({
            success: false,
            message: 'Product description must be a non-empty string'
        });
    }

    if (fields.price !== undefined && (!isValidNumber(fields.price) || Number(fields.price) <= 0)) {
        return res.status(400).json({
            success: false,
            message: 'Price must be a positive number'
        });
    }

    if (
        fields.stock_quantity !== undefined &&
        (!isValidNumber(fields.stock_quantity) || !Number.isSafeInteger(Number(fields.stock_quantity)) || Number(fields.stock_quantity) < 0)
    ) {
        return res.status(400).json({
            success: false,
            message: 'Stock quantity must be a non-negative integer'
        });
    }

    if (fields.image_url !== undefined && fields.image_url !== null && typeof fields.image_url !== 'string') {
        return res.status(400).json({
            success: false,
            message: 'Image URL must be a string or null'
        });
    }

    const updates = { ...fields };

    if (updates.name !== undefined) updates.name = updates.name.trim();
    if (updates.description !== undefined) updates.description = updates.description.trim();
    if (updates.price !== undefined) updates.price = Number(updates.price);
    if (updates.stock_quantity !== undefined) updates.stock_quantity = Number(updates.stock_quantity);
    if (updates.image_url !== undefined) updates.image_url = updates.image_url?.trim() || null;

    try {
        const updatedProduct = await productModel.updateProduct(id, updates);

        if (!updatedProduct) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        return res.json({
            success: true,
            message: 'Product updated successfully',
            product: updatedProduct
        });
    } catch (error) {
        console.error('Update product error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const deleteProduct = async (req, res) => {
    const { id } = req.params;

    if (!isValidId(id)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid product ID'
        });
    }

    try {
        const deletedProduct = await productModel.deleteProduct(id);

        if (!deletedProduct) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        return res.json({
            success: true,
            message: 'Product deleted successfully',
            product: deletedProduct
        });
    } catch (error) {
        console.error('Delete product error:', error);

        if (error.code === '23503') {
            return res.status(409).json({
                success: false,
                message: 'Cannot delete product because it is associated with existing orders or records'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

module.exports = {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
};