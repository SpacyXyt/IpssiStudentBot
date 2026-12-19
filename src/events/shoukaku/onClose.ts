import logger from '../../utils/logger.js';

async function onClose(name: string, code: number, reason: string) {
  logger.warn(`Lavalink node ${name} connection closed. ${code}: ${reason}`);
}

export default onClose;
