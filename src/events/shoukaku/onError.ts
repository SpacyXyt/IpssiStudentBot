import logger from '../../utils/logger.js';

async function onError(name: string, err: Error) {
  logger.warn(`Lavalink node ${name} not working.`);
  logger.debug({ error: err });
}

export default onError;
