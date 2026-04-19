const express = require('express');
const router = express.Router();
const {
  createRequest,
  getAllRequests,
  getRequestById,
  updateRequestStatus,
  offerHelp,
} = require('../controllers/requestController');
const { protect } = require('../middleware/authMiddleware'); // Using the existing auth middleware

// All routes below this point will use the 'protect' middleware
router.use(protect);

/**
 * @route   POST /api/requests
 * @desc    Create a new help request
 * @access  Private
 */
router.post('/', createRequest);

/**
 * @route   GET /api/requests
 * @desc    Get all help requests with filters
 * @access  Private
 */
router.get('/', getAllRequests);

/**
 * @route   GET /api/requests/:id
 * @desc    Get single help request by ID
 * @access  Private
 */
router.get('/:id', getRequestById);

/**
 * @route   PUT /api/requests/:id/status
 * @desc    Mark a request as solved or in-progress
 * @access  Private
 */
router.put('/:id/status', updateRequestStatus);

/**
 * @route   POST /api/requests/:id/help
 * @desc    Offer help on a specific request
 * @access  Private
 */
router.post('/:id/help', offerHelp);

module.exports = router;
