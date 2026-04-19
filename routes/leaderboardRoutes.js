const express = require('express');
const router = express.Router();
const { getLeaderboard } = require('../controllers/leaderboardController');
const { protect } = require('../middleware/authMiddleware'); // Using the existing auth middleware

// Apply protect middleware to all routes in this router
router.use(protect);

/**
 * @route   GET /api/leaderboard
 * @desc    Get top 10 users by helpCount
 * @access  Private
 */
router.get('/', getLeaderboard);

module.exports = router;
