const path = require('path');
const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');
const { Server } = require('socket.io');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
});

// Middleware
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());

// Static UI
app.use(express.static(path.join(__dirname, 'public')));

// DB
const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/laushs';
mongoose
  .connect(mongoUri)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.error('MongoDB connection error', err));

// Models
const User = require('./src/models/User');
const Message = require('./src/models/Message');

// Routes
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/chat', require('./src/routes/chat'));
app.use('/api/ai', require('./src/routes/ai'));

// Fallback to index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Socket.io Chat
io.use(async (socket, next) => {
  const { token } = socket.handshake.auth || {};
  if (!token) return next();
  try {
    const jwt = require('jsonwebtoken');
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'devsecret');
    socket.user = await User.findById(payload.id).select('-passwordHash');
  } catch (e) {
    // ignore invalid token
  }
  next();
});

io.on('connection', (socket) => {
  socket.on('join_room', (room) => {
    if (room) socket.join(room);
  });

  socket.on('message', async (payload) => {
    try {
      const { text, room } = payload || {};
      const senderId = socket.user?._id || null;
      const senderName = socket.user?.username || 'Guest';
      const senderRole = socket.user?.role || 'guest';
      const message = await Message.create({
        text,
        room: room || 'general',
        senderId,
        senderName,
        senderRole,
      });
      io.to(message.room).emit('message', {
        id: message._id,
        text: message.text,
        room: message.room,
        senderId,
        senderName,
        senderRole,
        createdAt: message.createdAt,
      });
    } catch (err) {
      console.error('Socket message error', err);
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`laushs server listening on http://localhost:${PORT}`);
});


