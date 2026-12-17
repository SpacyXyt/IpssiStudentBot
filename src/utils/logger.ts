import pino from 'pino';
import env from '../config/env.js';

const logger = pino({
  transport:
    env.NODE_ENV === 'development'
      ? {
          target: 'pino-pretty',
          options: {
            colorize: true,
          },
        }
      : undefined,
  level: env.LOG_LEVEL,
});

export default logger;
