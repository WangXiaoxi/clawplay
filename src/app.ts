import Fastify, { FastifyInstance } from 'fastify';
import { config } from './config/index.js';
import { createLogger } from './utils/logger.js';
import gameEnginePlugin from './plugins/game-engine.js';
import agentRegistryPlugin from './plugins/agent-registry.js';
import healthRoutes from './routes/health.js';
import gameRoutes from './routes/game.js';
import agentRoutes from './routes/agent.js';

const logger = createLogger('app');

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: {
      level: config.logLevel,
    },
  });

  await app.register(gameEnginePlugin);
  await app.register(agentRegistryPlugin);

  await app.register(healthRoutes);
  await app.register(gameRoutes);
  await app.register(agentRoutes);

  app.setErrorHandler((error, request, reply) => {
    logger.error(`Error handling request: ${error.message}`, {
      stack: error.stack,
      url: request.url,
      method: request.method,
    });

    reply.status(500).send({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: config.nodeEnv === 'development' ? error.message : 'Internal server error',
      },
    });
  });

  return app;
}

export { config };
