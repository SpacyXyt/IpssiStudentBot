import logger from '../../utils/logger.js';

async function onReady(name: string) {
  logger.info(`Lavalink node connected: ${name}`);
}

export default onReady;
