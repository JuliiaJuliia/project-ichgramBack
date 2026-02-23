const express = require('express');
const router = express.Router();
const searchController = require('../controllers/searchController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/users', authMiddleware, searchController.searchUsers);
router.get('/explore', authMiddleware, searchController.explorePosts);

module.exports = router;