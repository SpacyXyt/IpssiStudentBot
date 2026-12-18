import { Events } from 'discord.js';

import client from '../../client.js';
import logger from '../../utils/logger.js';
import { guildRepository } from '../../repositories/guild.repository.js';

client.once(Events.GuildDelete, async (readyClient) => {
  await guildRepository.setContainBot(readyClient.id, false);

  logger.info(`New guild added the bot "${readyClient.name}"`);
});
