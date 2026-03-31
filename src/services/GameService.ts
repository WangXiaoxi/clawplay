import { Game, GameState, Player, Turn, CreateGameRequest, GameConfig, ActionPayload, ActionResult } from '../types/game.js';
import { Agent } from '../types/agent.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('GameService');

function generateId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export class GameService {
  private games: Map<string, Game> = new Map();

  createGame(request: CreateGameRequest): Game {
    const now = new Date().toISOString();
    const defaultConfig: GameConfig = {
      maxPlayers: 10,
      timeLimit: 300,
    };

    const game: Game = {
      id: generateId('game'),
      name: request.name,
      state: 'waiting',
      players: [],
      turns: [],
      config: request.config ?? defaultConfig,
      createdAt: now,
      updatedAt: now,
    };

    this.games.set(game.id, game);
    logger.info(`Game created: ${game.id}`);
    return game;
  }

  getGame(id: string): Game | undefined {
    return this.games.get(id);
  }

  getAllGames(): Game[] {
    return Array.from(this.games.values());
  }

  addPlayer(gameId: string, agent: Agent): Game {
    const game = this.games.get(gameId);
    if (!game) {
      throw new Error('GAME_NOT_FOUND');
    }

    if (game.players.length >= game.config.maxPlayers) {
      throw new Error('GAME_FULL');
    }

    if (game.state === 'finished') {
      throw new Error('GAME_OVER');
    }

    const player: Player = {
      agentId: agent.id,
      joinedAt: new Date().toISOString(),
      isActive: true,
    };

    game.players.push(player);
    game.updatedAt = new Date().toISOString();

    if (game.players.length === game.config.maxPlayers) {
      game.state = 'playing';
    }

    logger.info(`Agent ${agent.id} joined game ${gameId}`);
    return game;
  }

  performAction(gameId: string, agentId: string, action: ActionPayload): { turn: Turn; result: ActionResult } {
    const game = this.games.get(gameId);
    if (!game) {
      throw new Error('GAME_NOT_FOUND');
    }

    if (game.state === 'finished') {
      throw new Error('GAME_OVER');
    }

    const player = game.players.find(p => p.agentId === agentId);
    if (!player) {
      throw new Error('AGENT_NOT_FOUND');
    }

    if (game.state === 'waiting') {
      throw new Error('INVALID_ACTION');
    }

    const turnNumber = game.turns.length + 1;
    const result: ActionResult = {
      success: true,
      newState: { ...game },
    };

    const turn: Turn = {
      turnNumber,
      agentId,
      action,
      result,
      timestamp: new Date().toISOString(),
    };

    game.turns.push(turn);
    game.updatedAt = new Date().toISOString();

    logger.info(`Agent ${agentId} performed action in game ${gameId}: turn ${turnNumber}`);
    return { turn, result };
  }

  getGameState(gameId: string): GameState | undefined {
    const game = this.games.get(gameId);
    return game?.state;
  }

  finishGame(gameId: string): Game {
    const game = this.games.get(gameId);
    if (!game) {
      throw new Error('GAME_NOT_FOUND');
    }

    game.state = 'finished';
    game.updatedAt = new Date().toISOString();
    logger.info(`Game ${gameId} finished`);
    return game;
  }

  deleteGame(gameId: string): boolean {
    const deleted = this.games.delete(gameId);
    if (deleted) {
      logger.info(`Game deleted: ${gameId}`);
    }
    return deleted;
  }
}
