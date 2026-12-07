const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const chatRateLimiter = require('../middleware/chatRateLimiter');

// Endpoint chính: POST /api/chat (và tương thích POST /api/v1/chat)
router.post('/', chatRateLimiter, chatController.getChatResponse);

module.exports = router;
