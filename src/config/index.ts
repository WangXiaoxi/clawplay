import dotenv from 'dotenv';
import { Type, Static } from '@sinclair/typebox';

dotenv.config();

const ConfigSchema = Type.Object({
  port: Type.Integer({ minimum: 1, maximum: 65535, default: 3000 }),
  host: Type.String({ default: '0.0.0.0' }),
  logLevel: Type.Union([
    Type.Literal('debug'),
    Type.Literal('info'),
    Type.Literal('warn'),
    Type.Literal('error'),
  ], { default: 'info' }),
  nodeEnv: Type.Union([
    Type.Literal('development'),
    Type.Literal('production'),
    Type.Literal('test'),
  ], { default: 'development' }),
});

type Config = Static<typeof ConfigSchema>;

function loadConfig(): Config {
  return {
    port: process.env.PORT ? parseInt(process.env.PORT, 10) : 3000,
    host: process.env.HOST || '0.0.0.0',
    logLevel: (process.env.LOG_LEVEL as Config['logLevel']) || 'info',
    nodeEnv: (process.env.NODE_ENV as Config['nodeEnv']) || 'development',
  };
}

export const config = loadConfig();

export type { Config };
