const express = require('express');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const router = new express.Router();

// Register
router.post('/register', async (req, res) => {
    try {
        console.log('Registering user...');
        const { name, email, phone, password, role } = req.body;

        // Basic validation
        if (!email || !password || !name) {
            return res.status(400).send({ error: 'Name, email and password are required' });
        }

        const user = new User({
            name,
            email,
            phone,
            passwordHash: password, // Will be hashed by pre-save hook
            role: role || 'customer'
        });

        await user.save();
        const token = await user.generateAuthToken();
        res.status(201).send({ user, token });
    } catch (e) {
        if (e.code === 11000) {
            return res.status(400).send({ error: 'Email already exists' });
        }
        console.error('Error during registration:', e);
        res.status(400).send({ error: 'Registration failed', details: e.message });
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).send({ error: 'Unable to login' });
        }

        const isMatch = await user.checkPassword(password);

        if (!isMatch) {
            return res.status(400).send({ error: 'Unable to login' });
        }

        const token = await user.generateAuthToken();
        res.send({ user, token });
    } catch (e) {
        res.status(400).send(e);
    }
});

// Get Me
router.get('/me', auth, async (req, res) => {
    res.send(req.user);
});

module.exports = router;
