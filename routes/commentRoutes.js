const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const commentController = require('../controllers/commentController');

router.post('/:id', authMiddleware, commentController.addComment);

module.exports = router;