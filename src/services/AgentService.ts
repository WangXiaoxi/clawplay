import { Agent, CreateAgentRequest, AgentCapabilities } from '../types/agent.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('AgentService');

function generateId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export class AgentService {
  private agents: Map<string, Agent> = new Map();

  createAgent(request: CreateAgentRequest): Agent {
    const now = new Date().toISOString();

    const agent: Agent = {
      id: generateId('agent'),
      name: request.name,
      capabilities: request.capabilities,
      strategy: request.strategy,
      createdAt: now,
    };

    this.agents.set(agent.id, agent);
    logger.info(`Agent created: ${agent.id}`);
    return agent;
  }

  getAgent(id: string): Agent | undefined {
    return this.agents.get(id);
  }

  getAllAgents(): Agent[] {
    return Array.from(this.agents.values());
  }

  hasCapability(agentId: string, capability: AgentCapabilities): boolean {
    const agent = this.agents.get(agentId);
    if (!agent) {
      return false;
    }
    return agent.capabilities.includes(capability);
  }

  deleteAgent(id: string): boolean {
    const deleted = this.agents.delete(id);
    if (deleted) {
      logger.info(`Agent deleted: ${id}`);
    }
    return deleted;
  }
}
