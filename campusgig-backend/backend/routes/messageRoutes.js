const express = require('express');
const router = express.Router();
const {
  startConversation,
  getConversations,
  getMessages,
  sendMessage,
  getUnreadCount,
} = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');

router.get('/unread-count', protect, getUnreadCount);
router.post('/conversations', protect, startConversation);
router.get('/conversations', protect, getConversations);
router.get('/conversations/:id', protect, getMessages);
router.post('/conversations/:id', protect, sendMessage);

module.exports = router;
