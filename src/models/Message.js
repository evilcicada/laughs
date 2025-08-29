const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    room: { type: String, default: 'general' },
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    senderName: { type: String },
    senderRole: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Message', MessageSchema);


