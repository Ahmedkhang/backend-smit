const bcrypt = require('bcryptjs');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

/**
 * Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const registerUser = async (req, res) => {
  const { name, email, password, role } = req.body;

  try {
    // 1. Basic validation
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // 2. Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // 3. Hash password (salt rounds 10)
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 4. Create user in database
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || 'Need Help',
    });

    if (user) {
      // 5. Return user data + JWT token (exclude password)
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    console.error('Register User Error:', error.message);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

/**
 * Authenticate a user and get token
 * @route   POST /api/auth/login
 * @access  Public
 */
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1. Find user by email
    const user = await User.findOne({ email });

    // 2. Compare password with bcrypt (using matchPassword method from model)
    if (user && (await user.matchPassword(password))) {
      // 3. If valid, return user data + JWT token
      res.status(200).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      // 4. If invalid, return 401 error
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error('Login User Error:', error.message);
    res.status(500).json({ message: 'Server error during login' });
  }
};

/**
 * Get current logged-in user profile
 * @route   GET /api/auth/me
 * @access  Private (Protected)
 */
const getMe = async (req, res) => {
  try {
    // User object is already attached to req in protect middleware (without password)
    res.status(200).json(req.user);
  } catch (error) {
    console.error('Get Profile Error:', error.message);
    res.status(500).json({ message: 'Server error while fetching profile' });
  }
};

/**
 * Update user profile
 * @route   PUT /api/auth/profile
 * @access  Private (Protected)
 */
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      // Update allowed fields only (Don't allow email/password update here as requested)
      user.name = req.body.name || user.name;
      user.role = req.body.role || user.role;
      user.skills = req.body.skills || user.skills;
      user.interests = req.body.interests || user.interests;
      user.location = req.body.location || user.location;

      const updatedUser = await user.save();

      // Return updated user
      res.status(200).json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        skills: updatedUser.skills,
        interests: updatedUser.interests,
        location: updatedUser.location,
        trustScore: updatedUser.trustScore,
        badges: updatedUser.badges,
        helpCount: updatedUser.helpCount,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error('Update Profile Error:', error.message);
    res.status(500).json({ message: 'Server error while updating profile' });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  updateProfile,
};
