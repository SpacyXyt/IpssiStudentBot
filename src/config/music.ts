import env from './env.js';

export const musicConfig = {
  nodes: [
    {
      name: 'Main',
      url: `${env.LAVALINK_HOST}:${env.LAVALINK_PORT}`,
      auth: env.LAVALINK_PASSWORD,
      secure: false,
    },
  ],
};
