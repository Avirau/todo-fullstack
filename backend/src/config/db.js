// MongoDB connection using Mongoose.
const mongoose = require('mongoose');

// Fail fast instead of queueing queries when the database is unavailable,
// so a dropped connection surfaces as an error the global handler can catch.
mongoose.set('bufferCommands', false);

async function connectDB(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is not defined. Copy .env.example to .env and set it.');
  }

  mongoose.connection.on('connected', () => console.log('MongoDB connected'));
  mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected'));
  mongoose.connection.on('error', (err) => console.error('MongoDB error:', err.message));

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  return mongoose.connection;
}

module.exports = connectDB;
