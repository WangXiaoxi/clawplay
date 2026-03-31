# ClawPlay - Agent Game Platform

A lightweight, extensible Node.js/Fastify framework for building games with AI-controlled agents.

## Features

- **Fastify-based REST API** - High-performance web framework
- **TypeScript** - Full type safety
- **Plugin Architecture** - Extensible game engine and agent registry
- **Runtime Validation** - @sinclair/typebox for schema validation
- **Comprehensive Testing** - Unit and integration tests with Node.js test runner

## Quick Start

```bash
npm install
npm run dev
```

## Available Scripts

- `npm run dev` - Run development server with hot reload
- `npm run build` - Compile TypeScript to JavaScript
- `npm start` - Run production server
- `npm test` - Run all tests
- `npm run test:unit` - Run unit tests only
- `npm run test:integration` - Run integration tests only
- `npm run lint` - Type check without emitting

## API Endpoints

### Health
- `GET /health` - Health check

### Games
- `POST /games` - Create a new game
- `GET /games` - List all games
- `GET /games/:id` - Get game details
- `POST /games/:id/join` - Agent joins game
- `POST /games/:id/action` - Agent performs action
- `GET /games/:id/state` - Get current game state

### Agents
- `POST /agents` - Register a new agent
- `GET /agents` - List all agents
- `GET /agents/:id` - Get agent details

## Configuration

Copy `.env.example` to `.env` and configure:

```
PORT=3000
HOST=0.0.0.0
LOG_LEVEL=info
NODE_ENV=development
```

## Architecture

```
src/
├── index.ts           # Application entry point
├── app.ts             # Fastify configuration
├── config/            # Environment configuration
├── plugins/           # Fastify plugins (game-engine, agent-registry)
├── routes/            # API route handlers
├── services/          # Business logic
├── types/             # TypeScript type definitions
└── utils/             # Logger utility
```

## License

MIT
