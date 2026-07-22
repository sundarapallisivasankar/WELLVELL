const mongoose = require('mongoose');

/**
 * Connects to MongoDB Atlas using the URI in the environment.
 * Fails fast and loudly if the connection can't be established,
 * since nothing else in the API is useful without a database.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
