import app from './app.js';
import config from './config/env.js';
import { connectDatabase } from './config/db.js';

async function start() {
  await connectDatabase();
  app.listen(config.PORT, () => {
    console.log(`TiffinSync backend listening on http://localhost:${config.PORT}`);
  });
}

process.on('unhandledRejection', (error) => {
  console.error(`Unhandled rejection: ${error.message}`);
  process.exit(1);
});

start().catch((error) => {
  console.error(`Server startup failed: ${error.message}`);
  process.exit(1);
});
