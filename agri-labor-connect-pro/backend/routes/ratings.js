const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { validateRating } = require('../lib/validators');
const router = express.Router();

// Rate a user (Farmer rates Worker or vice-versa)
router.post('/', auth, async (req, res) => {
    try {
        const { userId, rating } = req.body || {};
        const numericRating = validateRating(rating);
        if (!userId || numericRating === null) {
            return res.status(400).json({ message: 'Valid userId and rating between 1 and 5 are required' });
        }
        if (String(userId) === req.user.id) {
            return res.status(400).json({ message: 'You cannot rate yourself' });
        }

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const totalRating = user.rating * user.numRatings + numericRating;
        user.numRatings += 1;
        user.rating = totalRating / user.numRatings;

        await user.save();
        res.json({ message: 'Rating submitted', averageRating: user.rating });
    } catch (err) {
        res.status(500).json({ message: 'Failed to submit rating' });
    }
});

module.exports = router;
