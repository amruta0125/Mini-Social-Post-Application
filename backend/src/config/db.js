import mongoose from 'mongoose';

/**
 * Connects to MongoDB using Mongoose and the MONGO_URI environment variable.
 * Returns true when connected, or false if MONGO_URI is not yet configured.
 */
async function connectDB() {
  const mongoUri = process.env.MONGO_URI?.trim();

  if (!mongoUri || mongoUri === 'your_mongodb_connection_string') {
    console.warn(
      'MongoDB URI is not configured in .env. Skipping database connection.'
    );
    return false;
  }

  const conn = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return true;
}

export default connectDB;
