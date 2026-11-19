const productModel = require('../models/productModel');

// Get all products
const getAllProducts = async (req, res) => {
    try {
        const products = await productModel.getAllProducts();

        return res.json(products);

    } catch (error) {
        console.error('Get all products error:', error);

        return res.status(500).json({
            error: 'Internal server error'
        });
    }
};

// Get a product by ID with its associated categories
const getProductById = async (req, res) => {
    const id = req.params.id;

    if (!/^\d+$/.test(id) || Number(id) <= 0) {
        return res.status(400).json({
            error: 'Invalid product ID'
        });
    }

    try {
        const product = await productModel.getProductById(id);

        if (!product) {
            return res.status(404).json({
                error: 'Product not found'
            });
        }

        return res.json(product);

    } catch (error) {
        console.error('Get product error:', error);

        return res.status(500).json({
            error: 'Internal server error'
        });
    }
};

// Create a new product
const createProduct = async (req, res) => {
    const {
        name,
        description,
        price,
        stock_quantity,
        image_url
    } = req.body || {};

    if (
        typeof name !== 'string' ||
        !name.trim() ||
        typeof description !== 'string' ||
        !description.trim() ||
        price === undefined ||
        price === null ||
        price === '' ||
        !Number.isFinite(Number(price)) ||
        Number(price) <= 0 ||
        stock_quantity === undefined ||
        stock_quantity === null ||
        stock_quantity === '' ||
        !Number.isInteger(Number(stock_quantity)) ||
        Number(stock_quantity) < 0 ||
        (
            image_url !== undefined &&
            image_url !== null &&
            typeof image_url !== 'string'
        )
    ) {
        return res.status(400).json({
            error: 'Invalid product data'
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

        return res.status(201).json(product);

    } catch (error) {
        console.error('Create product error:', error);

        return res.status(500).json({
            error: 'Internal server error'
        });
    }
};

// Update an existing product
const updateProduct = async (req, res) => {
    const id = req.params.id;

    if (!/^\d+$/.test(id) || Number(id) <= 0) {
        return res.status(400).json({
            error: 'Invalid product ID'
        });
    }

    const fields = req.body || {};

    const allowedFields = [
        'name',
        'description',
        'price',
        'stock_quantity',
        'image_url'
    ];

    const providedFields = Object.keys(fields);

    // Reject unsupported or missing fields
    if (
        providedFields.length === 0 ||
        providedFields.some(key => !allowedFields.includes(key))
    ) {
        return res.status(400).json({
            error: 'Invalid or missing update fields'
        });
    }

    // Validate product name
    if (
        fields.name !== undefined &&
        (
            typeof fields.name !== 'string' ||
            !fields.name.trim()
        )
    ) {
        return res.status(400).json({
            error: 'Product name must be a non-empty string'
        });
    }

    // Validate product description
    if (
        fields.description !== undefined &&
        (
            typeof fields.description !== 'string' ||
            !fields.description.trim()
        )
    ) {
        return res.status(400).json({
            error: 'Product description must be a non-empty string'
        });
    }

    // Validate product price
    if (
        fields.price !== undefined &&
        (
            fields.price === null ||
            fields.price === '' ||
            !Number.isFinite(Number(fields.price)) ||
            Number(fields.price) <= 0
        )
    ) {
        return res.status(400).json({
            error: 'Price must be a positive number'
        });
    }

    // Validate stock quantity
    if (
        fields.stock_quantity !== undefined &&
        (
            fields.stock_quantity === null ||
            fields.stock_quantity === '' ||
            !Number.isInteger(Number(fields.stock_quantity)) ||
            Number(fields.stock_quantity) < 0
        )
    ) {
        return res.status(400).json({
            error: 'Stock quantity must be a non-negative integer'
        });
    }

    // Validate image URL
    if (
        fields.image_url !== undefined &&
        fields.image_url !== null &&
        typeof fields.image_url !== 'string'
    ) {
        return res.status(400).json({
            error: 'Image URL must be a string or null'
        });
    }

    // Normalize input values
    const updates = {
        ...fields
    };

    if (updates.name !== undefined) {
        updates.name = updates.name.trim();
    }

    if (updates.description !== undefined) {
        updates.description = updates.description.trim();
    }

    if (updates.price !== undefined) {
        updates.price = Number(updates.price);
    }

    if (updates.stock_quantity !== undefined) {
        updates.stock_quantity = Number(updates.stock_quantity);
    }

    if (updates.image_url !== undefined) {
        updates.image_url = updates.image_url?.trim() || null;
    }

    try {
        const updatedProduct = await productModel.updateProduct(
            id,
            updates
        );

        if (!updatedProduct) {
            return res.status(404).json({
                error: 'Product not found'
            });
        }

        return res.json({
            message: 'Product updated successfully',
            product: updatedProduct
        });

    } catch (error) {
        console.error('Update product error:', error);

        return res.status(500).json({
            error: 'Internal server error'
        });
    }
};

// Delete a product by ID
const deleteProduct = async (req, res) => {
    const id = req.params.id;

    if (!/^\d+$/.test(id) || Number(id) <= 0) {
        return res.status(400).json({
            error: 'Invalid product ID'
        });
    }

    try {
        const deletedProduct = await productModel.deleteProduct(id);

        if (!deletedProduct) {
            return res.status(404).json({
                error: 'Product not found'
            });
        }

        return res.json({
            message: 'Product deleted successfully',
            product: deletedProduct
        });

    } catch (error) {
        console.error('Delete product error:', error);

        if (error.code === '23503') {
            return res.status(409).json({
                error: 'Cannot delete product because it is associated with existing orders or records'
            });
        }

        return res.status(500).json({
            error: 'Internal server error'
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