const Post = require('../models/Post');

// Получение всех постов
exports.getAllPosts = async (req, res) => {
  const posts = await Post.find()
    .populate('user', 'username fullName')
    .sort({ createdAt: -1 });

  res.json(posts);
};

// Получение одного поста
exports.getPostById = async (req, res) => {
  const post = await Post.findById(req.params.id)
    .populate('user', 'username fullName');

  if (!post) {
    return res.status(404).json({ message: 'Post not found' });
  }

  res.json(post);
};

// Создание поста
exports.createPost = async (req, res) => {
  const { text } = req.body;

  let imageBase64 = null;

  if (req.file) {
    imageBase64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
  }

  const newPost = new Post({
    text,
    image: imageBase64,
    user: req.user.id
  });

  await newPost.save();

  res.status(201).json(newPost);
};

// Удаление поста
exports.deletePost = async (req, res) => {
  const post = await Post.findById(req.params.id);

  if (!post) return res.status(404).json({ message: 'Post not found' });

  if (post.user.toString() !== req.user.id) {
    return res.status(403).json({ message: 'Not authorized' });
  }

  await post.deleteOne();

  res.json({ message: 'Post deleted' });
};

// Обновление поста
exports.updatePost = async (req, res) => {
  const post = await Post.findById(req.params.id);

  if (!post) return res.status(404).json({ message: 'Post not found' });

  if (post.user.toString() !== req.user.id) {
    return res.status(403).json({ message: 'Not authorized' });
  }

  if (req.body.text) post.text = req.body.text;

  if (req.file) {
    post.image = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
  }

  await post.save();

  res.json(post);
};