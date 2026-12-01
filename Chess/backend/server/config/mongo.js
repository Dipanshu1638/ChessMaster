import mongoose from 'mongoose';
import config from './index.js';

export async function connectMongo() {
  if (!config.mongoUri) {
    throw new Error('MONGODB_URI is missing. Add it to the backend .env file.');
  }

  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 10000 });
  console.log('MongoDB connected successfully');

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected');
  });
  mongoose.connection.on('error', (error) => {
    console.error('MongoDB connection error:', error.message);
  });
}
