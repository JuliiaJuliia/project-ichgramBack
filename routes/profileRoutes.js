const express = require('express');
const router = express.Router();

console.log('PROFILE ROUTES ACTIVE');

const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');
const multer = require('multer');

const storage = multer.memoryStorage();
const upload = multer({ storage });

// Тестовый маршрут
router.get('/ping', (req, res) => {
  res.send('PROFILE ROUTES WORK');
});

// ✅ Новый маршрут для профиля авторизованного пользователя
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Получение профиля пользователя по ID
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Получение одного поста по ID
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const Post = require('../models/Post');

    const post = await Post.findById(req.params.id)
      .populate('user', 'username fullName');

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Обновление профиля
router.put('/', authMiddleware, upload.single('avatar'), async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (req.body.username) user.username = req.body.username;
    if (req.body.fullName) user.fullName = req.body.fullName;
    if (req.body.bio) user.bio = req.body.bio;

    if (req.file) {
      user.avatar = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    }

    await user.save();
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
