import { createApp } from './app.js';
import { loadConfig } from './config/index.js';
import { connectDatabase } from './db/connect.js';

const config = loadConfig();
const app = createApp();

async function start() {
  try {
    await connectDatabase(config.mongodbUri);
    console.log('[db] connected');
  } catch (error) {
    console.error('[db] failed to connect:', error.message);
    process.exit(1);
  }

  app.listen(config.port, () => {
    console.log(`[server] listening on http://localhost:${config.port}`);
  });
}

start();
