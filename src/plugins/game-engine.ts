import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';
import { GameService } from '../services/GameService.js';

declare module 'fastify' {
  interface FastifyInstance {
    gameEngine: GameService;
  }
}

const gameEnginePlugin: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  const gameService = new GameService();
  
  fastify.decorate('gameEngine', gameService);
  
  fastify.log.info('Game engine plugin loaded');
};

export default fp(gameEnginePlugin, {
  name: 'game-engine',
});
