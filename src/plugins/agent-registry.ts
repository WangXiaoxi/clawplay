import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';
import { AgentService } from '../services/AgentService.js';

declare module 'fastify' {
  interface FastifyInstance {
    agentRegistry: AgentService;
  }
}

const agentRegistryPlugin: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  const agentService = new AgentService();
  
  fastify.decorate('agentRegistry', agentService);
  
  fastify.log.info('Agent registry plugin loaded');
};

export default fp(agentRegistryPlugin, {
  name: 'agent-registry',
});
