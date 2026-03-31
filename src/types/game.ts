import { Type, Static } from '@sinclair/typebox';

// Game state enum
export const GameState = Type.Union([
  Type.Literal('waiting'),
  Type.Literal('playing'),
  Type.Literal('finished'),
]);

export type GameState = Static<typeof GameState>;

// Player in a game
export const Player = Type.Object({
  agentId: Type.String(),
  joinedAt: Type.String({ format: 'date-time' }),
  isActive: Type.Boolean(),
});

export type Player = Static<typeof Player>;

// Game configuration
export const GameConfig = Type.Object({
  maxPlayers: Type.Integer({ minimum: 1, maximum: 100 }),
  timeLimit: Type.Integer({ minimum: 0 }),
});

export type GameConfig = Static<typeof GameConfig>;

// Turn record
export const Turn = Type.Object({
  turnNumber: Type.Integer({ minimum: 1 }),
  agentId: Type.String(),
  action: Type.Any(),
  result: Type.Any(),
  timestamp: Type.String({ format: 'date-time' }),
});

export type Turn = Static<typeof Turn>;

// Game entity
export const Game = Type.Object({
  id: Type.String(),
  name: Type.String(),
  state: GameState,
  players: Type.Array(Player),
  turns: Type.Array(Turn),
  config: GameConfig,
  createdAt: Type.String({ format: 'date-time' }),
  updatedAt: Type.String({ format: 'date-time' }),
});

export type Game = Static<typeof Game>;

// Action payload
export const ActionPayload = Type.Object({
  type: Type.String(),
  payload: Type.Any(),
});

export type ActionPayload = Static<typeof ActionPayload>;

// Action result
export const ActionResult = Type.Object({
  success: Type.Boolean(),
  newState: Type.Optional(Type.Any()),
  error: Type.Optional(Type.String()),
});

export type ActionResult = Static<typeof ActionResult>;

// Create game request
export const CreateGameRequest = Type.Object({
  name: Type.String({ minLength: 1, maxLength: 255 }),
  config: Type.Optional(GameConfig),
});

export type CreateGameRequest = Static<typeof CreateGameRequest>;

// Join game request
export const JoinGameRequest = Type.Object({
  agentId: Type.String(),
});

export type JoinGameRequest = Static<typeof JoinGameRequest>;

// Perform action request
export const PerformActionRequest = Type.Object({
  agentId: Type.String(),
  action: ActionPayload,
});

export type PerformActionRequest = Static<typeof PerformActionRequest>;
