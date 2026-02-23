const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const authMiddleware = require('../middleware/authMiddleware');
const multer = require('multer');

// Настройка multer один раз
const upload = multer({ storage: multer.memoryStorage() });

// === Создать пост с изображением ===
router.post('/', authMiddleware, upload.single('image'), async (req, res) => {
  try {
    const text = req.body.text;
    let newPost = { user: req.user.id, text };

    if (req.file) {
      newPost.image = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    }

    const post = new Post(newPost);
    await post.save();
    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// === Получить все посты ===
router.get('/', async (req, res) => {
  try {
    const posts = await Post.find().populate('user', 'username fullName');
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// === Получить пост по ID ===
router.get('/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('user', 'username fullName');
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// === Лайк поста ===
router.put('/:id/like', authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    if (!post.likes.includes(req.user.id)) {
      post.likes.push(req.user.id);
      await post.save();
    }
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// === Комментировать пост ===
router.post('/:id/comment', authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const comment = { user: req.user.id, text: req.body.text };
    post.comments.push(comment);
    await post.save();
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// === Обновить пост ===
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    if (post.user.toString() !== req.user.id)
      return res.status(403).json({ message: 'You can edit only your post' });

    if (req.body.text) post.text = req.body.text;
    await post.save();
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// === Удалить пост ===
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    if (post.user.toString() !== req.user.id)
      return res.status(403).json({ message: 'You can delete only your post' });

    await post.deleteOne();
    res.json({ message: 'Post deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;