const Subscription = require('../models/Subscription');

// Подписка на пользователя
exports.followUser = async (req, res) => {
  try {
    const { userId } = req.params; // на кого подписываемся

    // Проверка: нельзя подписаться на себя
    if (req.user.id === userId)
      return res.status(400).json({ message: "Нельзя подписаться на себя" });

    // Проверка, есть ли уже подписка
    const existing = await Subscription.findOne({ follower: req.user.id, following: userId });
    if (existing) return res.status(400).json({ message: "Вы уже подписаны" });

    const subscription = new Subscription({ follower: req.user.id, following: userId });
    await subscription.save();
    res.status(201).json(subscription);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Отписка
exports.unfollowUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const subscription = await Subscription.findOneAndDelete({ follower: req.user.id, following: userId });
    if (!subscription) return res.status(404).json({ message: "Подписка не найдена" });
    res.json({ message: "Вы отписались" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Получить подписчиков пользователя
exports.getFollowers = async (req, res) => {
  try {
    const { userId } = req.params;
    const followers = await Subscription.find({ following: userId }).populate('follower', 'username fullName');
    res.json(followers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Получить подписки пользователя
exports.getFollowing = async (req, res) => {
  try {
    const { userId } = req.params;
    const following = await Subscription.find({ follower: userId }).populate('following', 'username fullName');
    res.json(following);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};