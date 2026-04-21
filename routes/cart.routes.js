const express = require('express');
const router = express.Router();
const Cart = require('../models/cart.model');

// ===============================
// إضافة للسلة
// ===============================
router.post('/add', async (req, res) => {
    try {
        const { productId, quantity } = req.body;

        console.log("🧾 CART BODY:", req.body);

        if (!req.session.isLoggedIn || !req.session.user) {
            return res.redirect('/login');
        }

        const qty = parseInt(quantity);

        if (!productId || isNaN(qty) || qty < 1) {
            return res.status(400).send("Invalid cart data");
        }

        const userId = req.session.user.id;

        let cart = await Cart.findOne({ user: userId });

        if (!cart) {
            cart = new Cart({
                user: userId,
                items: []
            });
        }

        // 🔥 FIX: حماية من null product
        const existingIndex = cart.items.findIndex(item =>
            item.product && item.product.toString() === productId
        );

        if (existingIndex > -1) {
            cart.items[existingIndex].quantity += qty;
        } else {
            cart.items.push({
                product: productId,
                quantity: qty
            });
        }

        await cart.save();

        return res.redirect('/cart');

    } catch (err) {
        console.error("🔥 CART ERROR:", err);
        return res.status(500).send(err.message);
    }
});

// ===============================
// عرض السلة
// ===============================
router.get('/', async (req, res) => {
    try {
        if (!req.session.isLoggedIn || !req.session.user) {
            return res.redirect('/login');
        }

        const cart = await Cart.findOne({ user: req.session.user.id })
            .populate('items.product');

        // 🔥 تنظيف المنتجات اللي اتحذفت من الداتا بيز
        if (cart) {
            cart.items = cart.items.filter(item => item.product !== null);
            await cart.save();
        }

        res.render('cart', {
            cart: cart || { items: [] }
        });

    } catch (err) {
        console.error(err);
        res.status(500).send(err.message);
    }
});

// ===============================
// حذف من السلة
// ===============================
router.post('/remove', async (req, res) => {
    try {
        const { productId } = req.body;

        if (!req.session.isLoggedIn || !req.session.user) {
            return res.redirect('/login');
        }

        const userId = req.session.user.id;

        const cart = await Cart.findOne({ user: userId });

        if (!cart) {
            return res.redirect('/cart');
        }

        // 🔥 FIX: حماية من null product
        cart.items = cart.items.filter(item =>
            item.product && item.product.toString() !== productId
        );

        await cart.save();

        return res.redirect('/cart');

    } catch (err) {
        console.error("🔥 REMOVE ERROR:", err);
        return res.status(500).send(err.message);
    }
});

module.exports = router;