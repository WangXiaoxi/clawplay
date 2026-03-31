import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert';
import { buildApp } from '../../src/app.js';

describe('Game API', () => {
  let app: any;

  beforeEach(async () => {
    app = await buildApp();
    await app.ready();
  });

  it('should pass health check', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/health',
    });

    assert.strictEqual(response.statusCode, 200);
    const body = JSON.parse(response.body);
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.data.status, 'healthy');
  });

  it('should create a game', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/games',
      payload: {
        name: 'Test Game',
        config: {
          maxPlayers: 2,
          timeLimit: 300,
        },
      },
    });

    assert.strictEqual(response.statusCode, 201);
    const body = JSON.parse(response.body);
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.data.name, 'Test Game');
    assert.strictEqual(body.data.state, 'waiting');
  });

  it('should list all games', async () => {
    await app.inject({
      method: 'POST',
      url: '/games',
      payload: { name: 'Game 1' },
    });
    await app.inject({
      method: 'POST',
      url: '/games',
      payload: { name: 'Game 2' },
    });

    const response = await app.inject({
      method: 'GET',
      url: '/games',
    });

    assert.strictEqual(response.statusCode, 200);
    const body = JSON.parse(response.body);
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.data.length, 2);
  });

  it('should get a game by id', async () => {
    const createResponse = await app.inject({
      method: 'POST',
      url: '/games',
      payload: { name: 'Test Game' },
    });
    const gameId = JSON.parse(createResponse.body).data.id;

    const response = await app.inject({
      method: 'GET',
      url: `/games/${gameId}`,
    });

    assert.strictEqual(response.statusCode, 200);
    const body = JSON.parse(response.body);
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.data.id, gameId);
  });

  it('should return 404 for non-existent game', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/games/non_existent_id',
    });

    assert.strictEqual(response.statusCode, 404);
    const body = JSON.parse(response.body);
    assert.strictEqual(body.success, false);
    assert.strictEqual(body.error.code, 'GAME_NOT_FOUND');
  });

  it('should register an agent', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/agents',
      payload: {
        name: 'Test Agent',
        capabilities: ['action', 'observation'],
      },
    });

    assert.strictEqual(response.statusCode, 201);
    const body = JSON.parse(response.body);
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.data.name, 'Test Agent');
    assert.ok(body.data.id.startsWith('agent_'));
  });

  it('should list all agents', async () => {
    await app.inject({
      method: 'POST',
      url: '/agents',
      payload: { name: 'Agent 1', capabilities: ['action'] },
    });
    await app.inject({
      method: 'POST',
      url: '/agents',
      payload: { name: 'Agent 2', capabilities: ['observation'] },
    });

    const response = await app.inject({
      method: 'GET',
      url: '/agents',
    });

    assert.strictEqual(response.statusCode, 200);
    const body = JSON.parse(response.body);
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.data.length, 2);
  });

  it('should get an agent by id', async () => {
    const createResponse = await app.inject({
      method: 'POST',
      url: '/agents',
      payload: { name: 'Test Agent', capabilities: ['action'] },
    });
    const agentId = JSON.parse(createResponse.body).data.id;

    const response = await app.inject({
      method: 'GET',
      url: `/agents/${agentId}`,
    });

    assert.strictEqual(response.statusCode, 200);
    const body = JSON.parse(response.body);
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.data.id, agentId);
  });

  it('should join agent to game', async () => {
    const gameResponse = await app.inject({
      method: 'POST',
      url: '/games',
      payload: { name: 'Test Game' },
    });
    const gameId = JSON.parse(gameResponse.body).data.id;

    const agentResponse = await app.inject({
      method: 'POST',
      url: '/agents',
      payload: { name: 'Test Agent', capabilities: ['action'] },
    });
    const agentId = JSON.parse(agentResponse.body).data.id;

    const response = await app.inject({
      method: 'POST',
      url: `/games/${gameId}/join`,
      payload: { agentId },
    });

    assert.strictEqual(response.statusCode, 200);
    const body = JSON.parse(response.body);
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.data.players.length, 1);
  });

  it('should get game state', async () => {
    const createResponse = await app.inject({
      method: 'POST',
      url: '/games',
      payload: { name: 'Test Game' },
    });
    const gameId = JSON.parse(createResponse.body).data.id;

    const response = await app.inject({
      method: 'GET',
      url: `/games/${gameId}/state`,
    });

    assert.strictEqual(response.statusCode, 200);
    const body = JSON.parse(response.body);
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.data.state, 'waiting');
  });
});
