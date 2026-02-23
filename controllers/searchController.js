// controllers/searchController.js
const User = require('../models/User');
const Post = require('../models/Post');

// Поиск пользователей по username или fullName
const searchUsers = async (req, res) => {
  try {
    const { query } = req.query; // ?query=имя
    const users = await User.find({
      $or: [
        { username: { $regex: query, $options: 'i' } },
        { fullName: { $regex: query, $options: 'i' } }
      ]
    }).select('username fullName');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Explore — случайные посты
const explorePosts = async (req, res) => {
  try {
    const posts = await Post.aggregate([{ $sample: { size: 20 } }]);
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { searchUsers, explorePosts };