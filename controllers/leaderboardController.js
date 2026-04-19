const User = require('../models/User');

/**
 * @desc    Get top 10 users by helpCount
 * @route   GET /api/leaderboard
 * @access  Private
 */
const getLeaderboard = async (req, res) => {
  try {
    const topUsers = await User.find({})
      .sort({ helpCount: -1 }) // Sort by helpCount descending
      .limit(10) // Get top 10
      .select('name helpCount trustScore badges'); // Select relevant fields

    res.status(200).json(topUsers);
  } catch (error) {
    console.error('Error fetching leaderboard:', error.message);
    res.status(500).json({ message: 'Server error fetching leaderboard' });
  }
};

module.exports = {
  getLeaderboard,
};
