const express = require('express');
const { authRequired } = require('../middleware/auth');
const Message = require('../models/Message');

const router = express.Router();

router.get('/history', authRequired, async (req, res) => {
  try {
    const room = req.query.room || 'general';
    const messages = await Message.find({ room }).sort({ createdAt: 1 }).limit(200);
    res.json(messages.map((m) => ({
      id: m._id,
      text: m.text,
      room: m.room,
      senderId: m.senderId,
      senderName: m.senderName,
      senderRole: m.senderRole,
      createdAt: m.createdAt,
    })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to load history' });
  }
});

module.exports = router;


