const Like = require('../models/Like');
const Post = require('../models/Post');

exports.toggleLike = async (req, res) => {
  try {
    const { id: postId } = req.params;
    const userId = req.user.id;

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    // Проверяем, есть ли уже лайк от пользователя
    const existingLike = await Like.findOne({ user: userId, post: postId });

    if (existingLike) {
      await existingLike.deleteOne();
      // Удаляем из массива лайков в посте
      post.likes = post.likes.filter(u => u.toString() !== userId);
      await post.save();
      return res.json({ message: 'Like removed', post });
    } else {
      const newLike = new Like({ user: userId, post: postId });
      await newLike.save();

      post.likes.push(userId);
      await post.save();
      return res.json({ message: 'Like added', post });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};