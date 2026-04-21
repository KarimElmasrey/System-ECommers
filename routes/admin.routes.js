const express = require('express');
const router = express.Router();

const upload = require('../middleware/upload');
const isAdmin = require('../middleware/is-admin');

const Product = require('../models/product.model');
const Category = require('../models/category.model');

// ==========================
// GET create product page
// ==========================
router.get('/products/new', isAdmin, async (req, res) => {
    try {
        const categories = await Category.find().select('name');
        res.render('add-product', { categories });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error loading page');
    }
});

// ==========================
// POST create product
// ==========================
router.post('/products', isAdmin, upload.single('image'), async (req, res) => {
    try {
        const { name, price, description, category, stock_quantity } = req.body;

        const imageUrl = req.file
            ? `/uploads/${req.file.filename}`
            : '/uploads/default.jpg';

        await Product.create({
            name,
            price,
            description,
            category,
            stock_quantity,
            image: imageUrl
        });

        res.redirect('/admin/products');

    } catch (err) {
        console.error(err);
        res.status(500).send('Error creating product');
    }
});

// ==========================
// GET all products (Admin page)
// ==========================
router.get('/products', isAdmin, async (req, res) => {
    try {
        const products = await Product.find().populate('category');
        res.render('products', { products });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error loading products');
    }
});

module.exports = router;