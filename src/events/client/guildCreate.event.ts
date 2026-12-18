import { Events } from 'discord.js';

import client from '../../client.js';
import logger from '../../utils/logger.js';
import { guildRepository } from '../../repositories/guild.repository.js';

client.once(Events.GuildCreate, async (readyClient) => {
  await guildRepository.getOrCreate(readyClient.id);

  await guildRepository.setName(readyClient.id, readyClient.name);
  await guildRepository.setContainBot(readyClient.id, true);

  logger.info(`New guild added the bot "${readyClient.name}"`);
});
