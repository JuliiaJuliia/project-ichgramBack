const Comment = require('../models/Comment');
const Post = require('../models/Post');

exports.addComment = async (req, res) => {
  try {
    const { id: postId } = req.params;
    const { text } = req.body;
    const userId = req.user.id;

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const comment = new Comment({ user: userId, post: postId, text });
    await comment.save();

    post.comments.push({ user: userId, text });
    await post.save();

    res.json(comment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};