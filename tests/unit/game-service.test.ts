import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert';
import { GameService } from '../../src/services/GameService.js';
import { AgentService } from '../../src/services/AgentService.js';

describe('GameService', () => {
  let gameService: GameService;
  let agentService: AgentService;

  beforeEach(() => {
    gameService = new GameService();
    agentService = new AgentService();
  });

  it('should create a game with default config', () => {
    const game = gameService.createGame({ name: 'Test Game' });
    
    assert.strictEqual(game.name, 'Test Game');
    assert.strictEqual(game.state, 'waiting');
    assert.strictEqual(game.players.length, 0);
    assert.strictEqual(game.turns.length, 0);
    assert.strictEqual(game.config.maxPlayers, 10);
    assert.strictEqual(game.config.timeLimit, 300);
  });

  it('should create a game with custom config', () => {
    const game = gameService.createGame({
      name: 'Custom Game',
      config: {
        maxPlayers: 4,
        timeLimit: 600,
      },
    });
    
    assert.strictEqual(game.config.maxPlayers, 4);
    assert.strictEqual(game.config.timeLimit, 600);
  });

  it('should get a game by id', () => {
    const created = gameService.createGame({ name: 'Test Game' });
    const retrieved = gameService.getGame(created.id);
    
    assert.strictEqual(retrieved?.id, created.id);
    assert.strictEqual(retrieved?.name, 'Test Game');
  });

  it('should return undefined for non-existent game', () => {
    const game = gameService.getGame('non_existent_id');
    assert.strictEqual(game, undefined);
  });

  it('should get all games', () => {
    gameService.createGame({ name: 'Game 1' });
    gameService.createGame({ name: 'Game 2' });
    
    const games = gameService.getAllGames();
    assert.strictEqual(games.length, 2);
  });

  it('should add a player to a game', () => {
    const game = gameService.createGame({ name: 'Test Game' });
    const agent = agentService.createAgent({
      name: 'Test Agent',
      capabilities: ['action'],
    });
    
    const updated = gameService.addPlayer(game.id, agent);
    
    assert.strictEqual(updated.players.length, 1);
    assert.strictEqual(updated.players[0]?.agentId, agent.id);
  });

  it('should throw when adding player to non-existent game', () => {
    const agent = agentService.createAgent({
      name: 'Test Agent',
      capabilities: ['action'],
    });
    
    assert.throws(() => {
      gameService.addPlayer('non_existent', agent);
    }, /GAME_NOT_FOUND/);
  });

  it('should throw when game is full', () => {
    const game = gameService.createGame({
      name: 'Small Game',
      config: { maxPlayers: 1, timeLimit: 100 },
    });
    const agent1 = agentService.createAgent({
      name: 'Agent 1',
      capabilities: ['action'],
    });
    const agent2 = agentService.createAgent({
      name: 'Agent 2',
      capabilities: ['action'],
    });
    
    gameService.addPlayer(game.id, agent1);
    
    assert.throws(() => {
      gameService.addPlayer(game.id, agent2);
    }, /GAME_FULL/);
  });

  it('should perform action in playing game', () => {
    const game = gameService.createGame({
      name: 'Test Game',
      config: { maxPlayers: 2, timeLimit: 100 },
    });
    const agent1 = agentService.createAgent({
      name: 'Agent 1',
      capabilities: ['action'],
    });
    const agent2 = agentService.createAgent({
      name: 'Agent 2',
      capabilities: ['action'],
    });
    
    gameService.addPlayer(game.id, agent1);
    gameService.addPlayer(game.id, agent2);
    
    const { turn, result } = gameService.performAction(game.id, agent1.id, {
      type: 'move',
      payload: { from: 'a1', to: 'a2' },
    });
    
    assert.strictEqual(turn.agentId, agent1.id);
    assert.strictEqual(turn.turnNumber, 1);
    assert.strictEqual(result.success, true);
  });

  it('should throw when performing action in waiting game', () => {
    const game = gameService.createGame({ name: 'Test Game' });
    const agent = agentService.createAgent({
      name: 'Test Agent',
      capabilities: ['action'],
    });
    
    gameService.addPlayer(game.id, agent);
    
    assert.throws(() => {
      gameService.performAction(game.id, agent.id, {
        type: 'move',
        payload: {},
      });
    }, /INVALID_ACTION/);
  });

  it('should get game state', () => {
    const game = gameService.createGame({ name: 'Test Game' });
    const state = gameService.getGameState(game.id);
    
    assert.strictEqual(state, 'waiting');
  });

  it('should finish a game', () => {
    const game = gameService.createGame({ name: 'Test Game' });
    const finished = gameService.finishGame(game.id);
    
    assert.strictEqual(finished.state, 'finished');
  });

  it('should delete a game', () => {
    const game = gameService.createGame({ name: 'Test Game' });
    const deleted = gameService.deleteGame(game.id);
    
    assert.strictEqual(deleted, true);
    assert.strictEqual(gameService.getGame(game.id), undefined);
  });
});
