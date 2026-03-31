import { Game } from '../types/game.js';
import { ActionPayload, ActionResult, Turn } from '../types/game.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('TurnService');

export class TurnService {
  processTurn(game: Game, agentId: string, action: ActionPayload): ActionResult {
    const existingPlayer = game.players.find(p => p.agentId === agentId);
    if (!existingPlayer) {
      return {
        success: false,
        error: 'Agent is not a player in this game',
      };
    }

    if (game.state === 'finished') {
      return {
        success: false,
        error: 'Game is already finished',
      };
    }

    logger.info(`Processing turn for agent ${agentId} in game ${game.id}`);
    
    return {
      success: true,
      newState: { ...game },
    };
  }

  validateTurnOrder(game: Game, agentId: string): boolean {
    if (game.turns.length === 0) {
      return true;
    }

    const lastTurn = game.turns[game.turns.length - 1];
    if (!lastTurn) {
      return true;
    }
    const lastAgentIndex = game.players.findIndex(p => p.agentId === lastTurn.agentId);
    const currentAgentIndex = game.players.findIndex(p => p.agentId === agentId);

    return (lastAgentIndex + 1) % game.players.length === currentAgentIndex;
  }

  createTurnRecord(game: Game, agentId: string, action: ActionPayload, result: ActionResult): Turn {
    return {
      turnNumber: game.turns.length + 1,
      agentId,
      action,
      result,
      timestamp: new Date().toISOString(),
    };
  }
}
