import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { Type } from '@sinclair/typebox';
import {
  CreateGameRequest,
  JoinGameRequest,
  PerformActionRequest,
} from '../types/game.js';
import { ApiErrorResponse } from '../types/api.js';

const gameRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  fastify.post('/games', {
    schema: {
      body: CreateGameRequest,
      response: {
        201: Type.Object({
          success: Type.Literal(true),
          data: Type.Any(),
        }),
        400: ApiErrorResponse,
      },
    },
  }, async (request, reply) => {
    try {
      const game = fastify.gameEngine.createGame(request.body as CreateGameRequest);
      return reply.status(201).send({
        success: true,
        data: game,
      });
    } catch (error) {
      return reply.status(400).send({
        success: false,
        error: {
          code: 'INVALID_REQUEST',
          message: error instanceof Error ? error.message : 'Unknown error',
        },
      });
    }
  });

  fastify.get('/games', async () => {
    const games = fastify.gameEngine.getAllGames();
    return {
      success: true,
      data: games,
    };
  });

  fastify.get('/games/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const game = fastify.gameEngine.getGame(id);

    if (!game) {
      return reply.status(404).send({
        success: false,
        error: {
          code: 'GAME_NOT_FOUND',
          message: `Game with id ${id} not found`,
        },
      });
    }

    return {
      success: true,
      data: game,
    };
  });

  fastify.post('/games/:id/join', {
    schema: {
      body: JoinGameRequest,
      response: {
        200: Type.Object({
          success: Type.Literal(true),
          data: Type.Any(),
        }),
        404: ApiErrorResponse,
        400: ApiErrorResponse,
      },
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      const { agentId } = request.body as { agentId: string };

      const agent = fastify.agentRegistry.getAgent(agentId);
      if (!agent) {
        return reply.status(404).send({
          success: false,
          error: {
            code: 'AGENT_NOT_FOUND',
            message: `Agent with id ${agentId} not found`,
          },
        });
      }

      const game = fastify.gameEngine.addPlayer(id, agent);
      return {
        success: true,
        data: game,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      const code = message.includes('NOT_FOUND') ? 'GAME_NOT_FOUND'
        : message.includes('FULL') ? 'GAME_FULL'
        : message.includes('OVER') ? 'GAME_OVER'
        : 'INVALID_ACTION';

      return reply.status(400).send({
        success: false,
        error: {
          code,
          message,
        },
      });
    }
  });

  fastify.post('/games/:id/action', {
    schema: {
      body: PerformActionRequest,
      response: {
        200: Type.Object({
          success: Type.Literal(true),
          data: Type.Any(),
        }),
        400: ApiErrorResponse,
        404: ApiErrorResponse,
      },
    },
  }, async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      const { agentId, action } = request.body as { agentId: string; action: any };

      const result = fastify.gameEngine.performAction(id, agentId, action);
      return {
        success: true,
        data: result,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      const code = message.includes('NOT_FOUND') ? 'GAME_NOT_FOUND'
        : message.includes('AGENT') ? 'AGENT_NOT_FOUND'
        : message.includes('OVER') ? 'GAME_OVER'
        : 'INVALID_ACTION';

      return reply.status(400).send({
        success: false,
        error: {
          code,
          message,
        },
      });
    }
  });

  fastify.get('/games/:id/state', async (request, reply) => {
    const { id } = request.params as { id: string };
    const state = fastify.gameEngine.getGameState(id);

    if (state === undefined) {
      return reply.status(404).send({
        success: false,
        error: {
          code: 'GAME_NOT_FOUND',
          message: `Game with id ${id} not found`,
        },
      });
    }

    return {
      success: true,
      data: { state },
    };
  });
};

export default gameRoutes;
