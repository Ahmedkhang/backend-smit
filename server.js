const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

const authRoutes = require('./routes/authRoutes');

const app = express();

/**
 * Middleware setup
 */
// Enable CORS for frontend (defaulting to localhost:3000 for development)
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

// Body parser middleware to handle JSON data
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

/**
 * MongoDB Connection
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1); // Exit process with failure
  }
};

connectDB();

/**
 * API Routes
 */
// Mount auth routes at both /api/auth and root / for flexibility
app.use('/api/auth', authRoutes);
app.use('/', authRoutes);

// Mount request routes
app.use('/api/requests', require('./routes/requestRoutes'));

// Mount leaderboard and notification routes
app.use('/api/leaderboard', require('./routes/leaderboardRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));

/**
 * Health Check Route
 */
app.get('/', (req, res) => {
  res.send('API is running...');
});

/**
 * Server Listening
 */
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
