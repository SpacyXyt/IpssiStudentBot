import { lavalink } from '../../client.js';
import logger from '../../utils/logger.js';

export default function onDisconnect(name: string, count: number) {
  logger.warn(`[Lavalink] Node "${name}" disconnected. Reconnect attempts: ${count}`);

  const shoukaku = lavalink.manager;
  if (!shoukaku) return;

  const node = shoukaku.nodes.get(name);
  if (!node) return;

  logger.error(`[Lavalink] Node "${name}" disconnected. Waiting for reconnection...`);
}
