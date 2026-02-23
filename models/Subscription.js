const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  follower: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // кто подписался
  following: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // на кого подписались
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Subscription', subscriptionSchema);