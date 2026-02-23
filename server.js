require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();

// Разрешаем CORS только с твоего фронтенда
app.use(
  cors({
    origin: 'http://localhost:3000', // 🔸 указать домен фронтенда
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  })
);
app.use(express.json());

// ======== Роуты ========
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const postRoutes = require('./routes/postRoutes');
const profileRoutes = require('./routes/profileRoutes');
const likeRoutes = require('./routes/likeRoutes');
const commentRoutes = require('./routes/commentRoutes');
const searchRoutes = require('./routes/searchRoutes');
const subscriptionRoutes = require('./routes/subscriptionRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/likes', likeRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/notifications', notificationRoutes);

// ======== Тестовые маршруты ========
app.get('/test', (req, res) => res.send('Сервер работает!'));
app.get('/hello', (req, res) => res.send('HELLO WORKS'));

// ======== Подключение к MongoDB ========
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.error('❌ Mongo error:', err));

mongoose.connection.on('connected', () => {
  console.log('Mongoose connected to:', mongoose.connection.name);
});

// ======== WebSocket / Socket.io ========
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: 'http://localhost:3000', // 🔸 обязательно совпадает с фронтом
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

io.on('connection', (socket) => {
  console.log('✅ Новое соединение:', socket.id);

  socket.on('joinRoom', (roomId) => {
    socket.join(roomId);
    console.log(`👥 ${socket.id} присоединился к комнате ${roomId}`);
  });

  socket.on('leaveRoom', (roomId) => {
    socket.leave(roomId);
    console.log(`👋 ${socket.id} покинул комнату ${roomId}`);
  });

  // 🔸 исправляем, чтобы имена параметров совпадали с фронтом
  socket.on('message', (msg) => {
    console.log(`💬 Сообщение в комнате ${msg.chatId}: ${msg.text}`);
    io.to(msg.chatId).emit('message', msg);
  });

  socket.on('disconnect', () => {
    console.log('❌ Отключение:', socket.id);
  });
});

// ======== Запуск сервера ========
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
