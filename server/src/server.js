import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env } from './config/env.js';

let server;

async function startServer() {
  try {
    await connectDatabase();
    console.log('Connected to MongoDB');

    const app = createApp();
    server = app.listen(env.port, () => {
      console.log(`Service Portal API listening on port ${env.port} (${env.nodeEnv})`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    if (error.message?.includes('ECONNREFUSED')) {
      console.error(
        'MongoDB is unreachable. Start your local MongoDB service or update MONGODB_URI in server/.env (e.g., MongoDB Atlas).'
      );
    }
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`\nReceived ${signal}. Shutting down gracefully...`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDatabase();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
