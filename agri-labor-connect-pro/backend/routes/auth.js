const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getJwtSecret } = require('../middleware/auth');
const router = express.Router();

const ALLOWED_ROLES = new Set(['Farmer', 'Worker']);

router.post('/register', async (req, res) => {
    try {
        const { name, email, password, role, location, phone } = req.body || {};
        if (!name || !email || !password || !ALLOWED_ROLES.has(role)) {
            return res.status(400).json({ message: 'Valid name, email, password, and role (Farmer/Worker) are required' });
        }
        if (String(password).length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters' });
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        const userExists = await User.findOne({ email: normalizedEmail });
        if (userExists) return res.status(400).json({ message: 'User already exists' });

        const user = new User({
            name: String(name).trim(),
            email: normalizedEmail,
            password,
            role,
            location: location ? String(location).trim() : '',
            phone: phone ? String(phone).trim() : '',
        });
        await user.save();

        const token = jwt.sign({ id: user._id, role: user.role }, getJwtSecret(), { expiresIn: '1d' });
        res.status(201).json({
            token,
            user: { id: user._id, name: user.name, email: user.email, role: user.role, location: user.location, phone: user.phone }
        });
    } catch (err) {
        res.status(500).json({ message: 'Registration failed' });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body || {};
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        const user = await User.findOne({ email: String(email).trim().toLowerCase() });
        if (!user || !(await user.comparePassword(password))) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: user._id, role: user.role }, getJwtSecret(), { expiresIn: '1d' });
        res.json({
            token,
            user: { id: user._id, name: user.name, email: user.email, role: user.role, location: user.location }
        });
    } catch (err) {
        res.status(500).json({ message: 'Authentication failed' });
    }
});

module.exports = router;
