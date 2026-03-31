import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert';
import { AgentService } from '../../src/services/AgentService.js';

describe('AgentService', () => {
  let agentService: AgentService;

  beforeEach(() => {
    agentService = new AgentService();
  });

  it('should create an agent', () => {
    const agent = agentService.createAgent({
      name: 'Test Agent',
      capabilities: ['action', 'observation'],
    });
    
    assert.strictEqual(agent.name, 'Test Agent');
    assert.deepStrictEqual(agent.capabilities, ['action', 'observation']);
    assert.ok(agent.id.startsWith('agent_'));
  });

  it('should create an agent with strategy', () => {
    const agent = agentService.createAgent({
      name: 'Strategic Agent',
      capabilities: ['action'],
      strategy: { type: 'aggressive' },
    });
    
    assert.deepStrictEqual(agent.strategy, { type: 'aggressive' });
  });

  it('should get an agent by id', () => {
    const created = agentService.createAgent({
      name: 'Test Agent',
      capabilities: ['action'],
    });
    const retrieved = agentService.getAgent(created.id);
    
    assert.strictEqual(retrieved?.id, created.id);
    assert.strictEqual(retrieved?.name, 'Test Agent');
  });

  it('should return undefined for non-existent agent', () => {
    const agent = agentService.getAgent('non_existent_id');
    assert.strictEqual(agent, undefined);
  });

  it('should get all agents', () => {
    agentService.createAgent({ name: 'Agent 1', capabilities: ['action'] });
    agentService.createAgent({ name: 'Agent 2', capabilities: ['observation'] });
    
    const agents = agentService.getAllAgents();
    assert.strictEqual(agents.length, 2);
  });

  it('should check if agent has capability', () => {
    const agent = agentService.createAgent({
      name: 'Test Agent',
      capabilities: ['action', 'observation'],
    });
    
    assert.strictEqual(agentService.hasCapability(agent.id, 'action'), true);
    assert.strictEqual(agentService.hasCapability(agent.id, 'observation'), true);
    assert.strictEqual(agentService.hasCapability(agent.id, 'communication'), false);
  });

  it('should return false for capability check on non-existent agent', () => {
    assert.strictEqual(agentService.hasCapability('non_existent', 'action'), false);
  });

  it('should delete an agent', () => {
    const agent = agentService.createAgent({
      name: 'Test Agent',
      capabilities: ['action'],
    });
    const deleted = agentService.deleteAgent(agent.id);
    
    assert.strictEqual(deleted, true);
    assert.strictEqual(agentService.getAgent(agent.id), undefined);
  });

  it('should return false when deleting non-existent agent', () => {
    const deleted = agentService.deleteAgent('non_existent_id');
    assert.strictEqual(deleted, false);
  });
});
