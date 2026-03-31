import { Type, Static } from '@sinclair/typebox';

// Agent capabilities
export const AgentCapabilities = Type.Union([
  Type.Literal('action'),
  Type.Literal('observation'),
  Type.Literal('communication'),
]);

export type AgentCapabilities = Static<typeof AgentCapabilities>;

// Strategy handler type
export type StrategyHandler = (context: {
  gameState: unknown;
  agentId: string;
}) => Promise<unknown>;

// Agent entity
export const Agent = Type.Object({
  id: Type.String(),
  name: Type.String(),
  capabilities: Type.Array(AgentCapabilities),
  strategy: Type.Optional(Type.Any()), // StrategyHandler - serialized for storage
  createdAt: Type.String({ format: 'date-time' }),
});

export type Agent = Static<typeof Agent>;

// Create agent request
export const CreateAgentRequest = Type.Object({
  name: Type.String({ minLength: 1, maxLength: 255 }),
  capabilities: Type.Array(AgentCapabilities),
  strategy: Type.Optional(Type.Any()),
});

export type CreateAgentRequest = Static<typeof CreateAgentRequest>;
