const express = require('express');
const User = require('../models/user.model');
const router = express.Router();

// =======================
// Register Page
// =======================
router.get('/register', (req, res) => {
    res.render('register');
});

// =======================
// Register Action
// =======================
router.post('/register', async (req, res) => {
    try {
        const { first_name, last_name, email, password, phone, address } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).send('Email already exists');
        }

        const user = new User({
            name: { first: first_name, last: last_name },
            email,
            password,
            phone,
            address: address || "Not provided",
            role: 'customer'
        });

        await user.save();

        res.redirect('/login');

    } catch (err) {
        console.error("REGISTER ERROR:", err);
        res.status(500).send(err.message);
    }
});

// =======================
// Login Page
// =======================
router.get('/login', (req, res) => {
    res.render('login');
});

// =======================
// Login Action
// =======================
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email }).select('+password');

        if (!user) return res.status(400).send('Invalid credentials');

        const isMatch = await user.matchPassword(password);

        if (!isMatch) return res.status(400).send('Invalid credentials');

        // تنظيف session
        req.session.user = {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        req.session.isLoggedIn = true;

        req.session.save(() => {
            const redirectUrl =
                req.session.returnTo ||
                (user.role === 'admin' ? '/admin/products/new' : '/');

            delete req.session.returnTo;

            res.redirect(redirectUrl);
        });

    } catch (err) {
        res.status(500).send('Login error');
    }
});

// =======================
// Logout
// =======================
router.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/login');
    });
});

module.exports = router;