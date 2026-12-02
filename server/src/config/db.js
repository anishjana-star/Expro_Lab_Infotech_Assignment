import mongoose from 'mongoose';
import { env } from './env.js';

/**
 * Establishes a MongoDB connection using Mongoose with sensible timeouts.
 */
export async function connectDatabase(uri = env.mongodbUri) {
  mongoose.set('strictQuery', true);

  const connection = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });

  return connection;
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
