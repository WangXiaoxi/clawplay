import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { Type } from '@sinclair/typebox';
import { CreateAgentRequest } from '../types/agent.js';
import { ApiErrorResponse } from '../types/api.js';

const agentRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  fastify.post('/agents', {
    schema: {
      body: CreateAgentRequest,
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
      const agent = fastify.agentRegistry.createAgent(request.body as CreateAgentRequest);
      return reply.status(201).send({
        success: true,
        data: agent,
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

  fastify.get('/agents', async () => {
    const agents = fastify.agentRegistry.getAllAgents();
    return {
      success: true,
      data: agents,
    };
  });

  fastify.get('/agents/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const agent = fastify.agentRegistry.getAgent(id);

    if (!agent) {
      return reply.status(404).send({
        success: false,
        error: {
          code: 'AGENT_NOT_FOUND',
          message: `Agent with id ${id} not found`,
        },
      });
    }

    return {
      success: true,
      data: agent,
    };
  });
};

export default agentRoutes;
