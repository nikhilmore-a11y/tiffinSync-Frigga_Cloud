import mongoose from 'mongoose';
import config from './env.js';

export async function connectDatabase() {
  try {
    await mongoose.connect(config.MONGODB_URI);
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    throw error;
  }
}
