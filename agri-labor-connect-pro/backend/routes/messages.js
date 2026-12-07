const express = require('express');
const Message = require('../models/Message');
const auth = require('../middleware/auth');
const router = express.Router();

// Send a message
router.post('/', auth, async (req, res) => {
    try {
        const { receiverId, message } = req.body || {};
        const trimmedMessage = typeof message === 'string' ? message.trim() : '';
        if (!receiverId || !trimmedMessage) {
            return res.status(400).json({ message: 'receiverId and non-empty message are required' });
        }

        const newMessage = new Message({
            sender: req.user.id,
            receiver: receiverId,
            message: trimmedMessage
        });
        await newMessage.save();

        res.status(201).json(newMessage);
    } catch (err) {
        res.status(500).json({ message: 'Failed to send message' });
    }
});

// Get messages between two users
router.get('/:otherUserId', auth, async (req, res) => {
    try {
        const messages = await Message.find({
            $or: [
                { sender: req.user.id, receiver: req.params.otherUserId },
                { sender: req.params.otherUserId, receiver: req.user.id }
            ]
        }).sort({ createdAt: 1 });
        res.json(messages);
    } catch (err) {
        res.status(500).json({ message: 'Failed to load messages' });
    }
});

module.exports = router;
