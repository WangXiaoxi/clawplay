import { buildApp, config } from './app.js';
import { createLogger } from './utils/logger.js';

const logger = createLogger('index');

async function main() {
  try {
    const app = await buildApp();
    
    await app.listen({
      port: config.port,
      host: config.host,
    });

    logger.info(`Server running at http://${config.host}:${config.port}`);
  } catch (error) {
    logger.error('Failed to start server', error);
    process.exit(1);
  }
}

main();
