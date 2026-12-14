// Entry point: validates config, connects to MongoDB, then starts the HTTP server.
const config = require('./src/config/env');
const connectDB = require('./src/config/db');

async function start() {
  await connectDB(config.mongoUri);

  // Load the app (and its Mongoose models) only after the connection is open,
  // so models can create their collections and indexes (e.g. unique email).
  const app = require('./src/app');

  app.listen(config.port, () => {
    console.log(`API server running on http://localhost:${config.port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
