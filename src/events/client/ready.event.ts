import { Events } from 'discord.js';

import client from '../../client.js';
import logger from '../../utils/logger.js';

client.once(Events.ClientReady, (readyClient) => {
  logger.info(`Client ready and connected as ${readyClient.user.tag}`);
});
