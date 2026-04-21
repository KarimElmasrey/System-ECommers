const express = require('express');
const router = express.Router();
const Product = require('../models/product.model');

// ======================
// Home - All Products
// ======================
router.get('/', async (req, res) => {
    try {
        const products = await Product.find().populate('category');
        res.render('index', { products });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error loading products');
    }
});

// ======================
// Product Details
// ======================
router.get('/product/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id).populate('category');

        if (!product) {
            return res.status(404).send('Product not found');
        }

        res.render('shop/product-details', { product });

    } catch (err) {
        console.error(err);
        res.status(500).send('Error loading product details');
    }
});

module.exports = router;