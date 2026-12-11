const mongoose = require("mongoose");

/**
 * Connect to MongoDB using the provided connection string or environment variable.
 * @param {string} [uri] - Optional MongoDB connection URI override.
 * @returns {Promise<typeof mongoose>} Mongoose instance.
 */
async function connectDB(uri = process.env.MONGODB_URI) {
  if (!uri) {
    throw new Error("MONGODB_URI is not defined in environment variables");
  }

  return mongoose.connect(uri);
}

module.exports = { connectDB };
