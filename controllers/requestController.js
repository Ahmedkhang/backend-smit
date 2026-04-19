const Request = require('../models/Request');
const Notification = require('../models/Notification');
const User = require('../models/User');
// Import AI utility functions
const { detectCategory, suggestTags, detectUrgency } = require('../utils/aiRequestUtils');

/**
 * @desc    Create a new help request
 * @route   POST /api/requests
 * @access  Private
 */
const createRequest = async (req, res) => {
  const { title, description, urgency, location, category } = req.body;

  try {
    // Basic input validation
    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required' });
    }

    // --- AI Analysis ---
    const aiCategoryResult = detectCategory(title, description);
    const aiTagsResult = suggestTags(title, description);
    const aiUrgencyResult = detectUrgency(title, description);
    // --- End AI Analysis ---

    // Determine final category and urgency, prioritizing user input if provided
    const finalCategory = category || aiCategoryResult;
    const finalUrgency = urgency || aiUrgencyResult;

    const newRequest = await Request.create({
      user: req.user._id, // User ID from protected middleware
      title,
      description,
      category: finalCategory, // Use user-provided or AI-detected category
      urgency: finalUrgency,   // Use user-provided or AI-detected urgency
      location,
      // Save AI-generated fields
      aiCategory: aiCategoryResult,
      aiTags: aiTagsResult,
      aiUrgency: aiUrgencyResult,
    });

    // Populate user details for the response
    const populatedRequest = await Request.findById(newRequest._id).populate('user', 'name email role trustScore');

    // --- Create Notification for potential helpers ---
    // Use the finalCategory for notification logic.
    // In a real app, you'd query users who might be able to help based on category/location
    // For simplicity, we'll create a generic notification if the category is 'Technical' or 'Academic' for now.
    if (newRequest.category === 'Technical' || newRequest.category === 'Academic') {
      const potentialHelpers = await User.find({
        // Example: Find users who can help or have specific skills
        role: { $in: ['Can Help', 'Both'] }
        // Add more sophisticated matching here if user skills/interests are well-defined
      });

      for (const helper of potentialHelpers) {
        // Avoid notifying the requester themselves
        if (helper._id.toString() !== req.user._id.toString()) {
          await Notification.create({
            user: helper._id,
            type: 'new_request',
            relatedRequest: newRequest._id,
            relatedUser: req.user._id,
            message: `A new help request titled "${newRequest.title}" has been posted.`,
          });
        }
      }
    }

    res.status(201).json(populatedRequest);

  } catch (error) {
    console.error('Error creating request:', error.message);
    res.status(500).json({ message: 'Server error creating request' });
  }
};

/**
 * @desc    Get all help requests with filtering and search
 * @route   GET /api/requests
 * @access  Private
 */
const getAllRequests = async (req, res) => {
  try {
    const { category, urgency, search, status } = req.query;

    // Build query object for filtering
    const query = {
      // user: { $ne: req.user._id }, // Uncomment if you want to exclude the current user's requests
      status: status || 'Open', // Default to 'Open' if no status filter
    };

    // Allow filtering by AI category as well if needed in the future, for now use user-provided or AI-generated primary fields.
    if (category) {
      query.category = category;
    }
    if (urgency) {
      query.urgency = urgency;
    }

    // Search by title or description
    if (search) {
      const searchRegex = new RegExp(search, 'i'); // Case-insensitive search
      query.$or = [
        { title: searchRegex },
        { description: searchRegex },
      ];
    }

    // Find requests and populate user details
    const requests = await Request.find(query)
      .populate('user', 'name email role trustScore')
      .sort({ createdAt: -1 }); // Sort by creation date, newest first

    res.status(200).json(requests);
  } catch (error) {
    console.error('Error fetching requests:', error.message);
    res.status(500).json({ message: 'Server error fetching requests' });
  }
};

/**
 * @desc    Get single help request by ID
 * @route   GET /api/requests/:id
 * @access  Private
 */
const getRequestById = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate('user', 'name email role trustScore')
      .populate('helpers.user', 'name email role trustScore'); // Populate helper details

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Basic access control example: only requester or helpers can see details if not open.
    // This logic can be expanded.
    if (request.user.toString() !== req.user._id.toString() &&
        !request.helpers.some(h => h.user.toString() === req.user._id.toString()) &&
        request.status !== 'Open') {
      // For now, let's assume any authenticated user can view details of any request.
      // A more robust implementation would gate this based on request status and user roles.
    }

    res.status(200).json(request);
  } catch (error) {
    console.error('Error fetching request by ID:', error.message);
    res.status(500).json({ message: 'Server error fetching request' });
  }
};

/**
 * @desc    Mark a request as solved or in-progress
 * @route   PUT /api/requests/:id/status
 * @access  Private
 */
const updateRequestStatus = async (req, res) => {
  const { status } = req.body; // Expecting 'Solved' or 'In-Progress'

  try {
    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Authorization check: Only the requester can change status
    if (request.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'User not authorized to update this request' });
    }

    // Validate status update
    if (status !== 'Solved' && status !== 'In-Progress') {
      return res.status(400).json({ message: 'Invalid status. Use "Solved" or "In-Progress".' });
    }

    const oldStatus = request.status;
    request.status = status;
    const updatedRequest = await request.save();

    // --- Handle status change logic ---
    if (status === 'Solved') {
      // Note: helpCount update is ambiguous without knowing the specific solver.
      // This endpoint only provides the status change, not which helper solved it.
      // A more complete solution would involve selecting a helper to solve or marking a specific helper.

      // Notify the requester that their request is solved
      await Notification.create({
        user: req.user._id,
        type: 'request_solved',
        relatedRequest: request._id,
        message: `Your help request "${request.title}" has been marked as Solved.`,
      });

      // Notify all helpers that the request is solved
      for (const helper of request.helpers) {
        if (helper.user.toString() !== req.user._id.toString()) {
          await Notification.create({
            user: helper.user,
            type: 'request_solved',
            relatedRequest: request._id,
            relatedUser: req.user._id,
            message: `Help request "${request.title}" has been marked as Solved.`,
          });
        }
      }
      console.log("Request marked as Solved. helpCount update is ambiguous without knowing the specific solver.");

    } else if (status === 'In-Progress' && oldStatus === 'Open') {
        // Notify requester
        await Notification.create({
          user: req.user._id,
          type: 'request_updated',
          relatedRequest: request._id,
          message: `Your help request "${request.title}" is now In-Progress.`,
        });

        // Notify all helpers that the request is now in progress
        for (const helper of request.helpers) {
          if (helper.user.toString() !== req.user._id.toString()) {
            await Notification.create({
              user: helper.user,
              type: 'request_updated',
              relatedRequest: request._id,
              relatedUser: req.user._id,
              message: `Help request "${request.title}" is now In-Progress.`,
            });
          }
        }
    }

    // Re-populate user details for response
    const populatedRequest = await Request.findById(updatedRequest._id).populate('user', 'name email role trustScore');
    res.status(200).json(populatedRequest);

  } catch (error) {
    console.error('Error updating request status:', error.message);
    res.status(500).json({ message: 'Server error updating request status' });
  }
};

/**
 * @desc    Offer help on a specific request
 * @route   POST /api/requests/:id/help
 * @access  Private
 */
const offerHelp = async (req, res) => {
  const { message } = req.body;

  try {
    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Prevent user from offering help on their own request
    if (request.user.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot offer help on your own request' });
    }

    // Prevent offering help multiple times
    const existingHelper = request.helpers.find(h => h.user.toString() === req.user._id.toString());
    if (existingHelper) {
      return res.status(400).json({ message: 'You have already offered help on this request' });
    }

    const newHelper = {
      user: req.user._id,
      message: message || '', // Optional message
    };

    request.helpers.push(newHelper);
    // If status is 'Open', change it to 'In-Progress' when the first help is offered
    if (request.status === 'Open') {
        request.status = 'In-Progress';
    }

    const updatedRequest = await request.save();

    // --- Create Notification for the Requester ---
    // Fetch requester's details
    const requester = await User.findById(request.user);
    if (requester) {
      await Notification.create({
        user: requester._id,
        type: 'help_offered',
        relatedRequest: request._id,
        relatedUser: req.user._id,
        message: `${req.user.name} has offered help on your request "${request.title}".`,
      });
    }

    // --- Create Notification for other helpers if any ---
    for (const helper of request.helpers) {
        if (helper.user.toString() !== req.user._id.toString() && helper.user.toString() !== request.user.toString()) {
             await Notification.create({
                user: helper.user,
                type: 'new_helper',
                relatedRequest: request._id,
                relatedUser: req.user._id,
                message: `${req.user.name} has offered help on the request "${request.title}".`,
            });
        }
    }

    // Populate user and helper details for response
    const populatedRequest = await Request.findById(updatedRequest._id).populate('user', 'name email role trustScore').populate('helpers.user', 'name email role trustScore');

    res.status(200).json(populatedRequest);

  } catch (error) {
    console.error('Error offering help:', error.message);
    res.status(500).json({ message: 'Server error offering help' });
  }
};

module.exports = {
  createRequest,
  getAllRequests,
  getRequestById,
  updateRequestStatus,
  offerHelp,
};
