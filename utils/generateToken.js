const jwt = require('jsonwebtoken');

/**
 * Generate a JWT token for a user
 * @param {string} id - The user ID
 * @returns {string} The signed JWT token
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '7d', // Token expires in 7 days as requested
  });
};

module.exports = generateToken;
