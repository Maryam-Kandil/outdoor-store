
const productModel = require('../models/productModel');

// Get all products
const getAllProducts = async (req, res) => {
    try {
        const products = await productModel.getAllProducts();
        res.json(products);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: 'Internal server error'
        });
    }
};

// Get a product by ID with its category
const getProductById = async (req, res) => {
    const id = req.params.id;

    if (!/^\d+$/.test(id) || Number(id) <= 0) {
        return res.status(400).json({
            error: 'Invalid product ID'
        });
    }

    try {
        const product = await productModel.getProductById(id);

        if (product.length === 0) {
            return res.status(404).json({
                error: 'Product not found'
            });
        }

        res.json(product);
    } catch (error) {
        console.error(error);
        res.status(500).json({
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
        (image_url !== undefined &&
            image_url !== null &&
            typeof image_url !== 'string')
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
        console.error(error);

        return res.status(500).json({
            error: 'Internal server error'
        });
    }
};

module.exports = {
    getAllProducts,
    getProductById,
    createProduct
};