const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const subscriptionController = require('../controllers/subscriptionController');

router.post('/follow/:userId', authMiddleware, subscriptionController.followUser);
router.delete('/unfollow/:userId', authMiddleware, subscriptionController.unfollowUser);
router.get('/followers/:userId', authMiddleware, subscriptionController.getFollowers);
router.get('/following/:userId', authMiddleware, subscriptionController.getFollowing);

module.exports = router;