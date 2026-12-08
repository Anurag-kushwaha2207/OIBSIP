const mongoose = require('mongoose');

let mongoReady = false;

/**
 * Connects to MongoDB if MONGO_URI is provided and reachable.
 * Falls back gracefully to local JSON storage when MongoDB is unavailable.
 */
const connectDB = async () => {
  const uri = process.env.MONGO_URI && process.env.MONGO_URI.trim();
  if (!uri) {
    console.log('MONGO_URI not set — running with local JSON persistence (backend/data/tasks.json).');
    mongoReady = false;
    return false;
  }

  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
    mongoReady = true;
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    mongoReady = false;
    console.warn(`MongoDB unreachable (${error.message}) — falling back to local JSON persistence.`);
    return false;
  }
};

const isMongoReady = () => mongoReady;

module.exports = { connectDB, isMongoReady };
