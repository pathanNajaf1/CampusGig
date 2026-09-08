const express = require('express');
const router = express.Router();
const { getStats, getMyStats } = require('../controllers/statsController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getStats);
router.get('/me', protect, getMyStats);

module.exports = router;
