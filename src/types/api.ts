import { Type, Static } from '@sinclair/typebox';

// Generic API success response
export const ApiSuccessResponse = Type.Object({
  success: Type.Literal(true),
  data: Type.Any(),
});

export type ApiSuccessResponse = Static<typeof ApiSuccessResponse>;

// Error details
export const ErrorDetails = Type.Object({
  code: Type.String(),
  message: Type.String(),
  details: Type.Optional(Type.Any()),
});

export type ErrorDetails = Static<typeof ErrorDetails>;

// Generic API error response
export const ApiErrorResponse = Type.Object({
  success: Type.Literal(false),
  error: ErrorDetails,
});

export type ApiErrorResponse = Static<typeof ApiErrorResponse>;

// Union of API responses
export const ApiResponse = Type.Union([ApiSuccessResponse, ApiErrorResponse]);

export type ApiResponse = Static<typeof ApiResponse>;

// Error codes
export const ErrorCode = Type.Union([
  Type.Literal('GAME_NOT_FOUND'),
  Type.Literal('AGENT_NOT_FOUND'),
  Type.Literal('INVALID_ACTION'),
  Type.Literal('GAME_FULL'),
  Type.Literal('NOT_YOUR_TURN'),
  Type.Literal('GAME_OVER'),
  Type.Literal('INTERNAL_ERROR'),
]);

export type ErrorCode = Static<typeof ErrorCode>;

// Pagination
export const PaginationParams = Type.Object({
  page: Type.Optional(Type.Integer({ minimum: 1, default: 1 })),
  limit: Type.Optional(Type.Integer({ minimum: 1, maximum: 100, default: 20 })),
});

export type PaginationParams = Static<typeof PaginationParams>;

// Paginated response
export const PaginatedResponse = Type.Object({
  items: Type.Array(Type.Any()),
  total: Type.Integer(),
  page: Type.Integer(),
  limit: Type.Integer(),
  totalPages: Type.Integer(),
});

export type PaginatedResponse = Static<typeof PaginatedResponse>;
