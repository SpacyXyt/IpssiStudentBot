import { Events } from 'discord.js';

import client from '../../client.js';
import logger from '../../utils/logger.js';
import { calendarRepository } from '../../repositories/calendar.repository.js';
import { syncCalendar } from '../../services/calendar.sync.js';
import { guildRepository } from '../../repositories/guild.repository.js';

client.once(Events.ClientReady, async (readyClient) => {
  const guilds = await guildRepository.getAll();
  let joined = 0;
  let removed = 0;

  for (const guild of guilds) {
    const g = await readyClient.guilds.cache.get(guild.guildId);
    await guildRepository.setContainBot(guild.guildId, g ? true : false);
    await guildRepository.setName(guild.guildId, g ? g.name : '');
    if (!g) removed++;
  }

  readyClient.guilds.cache.forEach(async (guild) => {
    if (!guilds.some((g) => g.guildId === guild.id)) {
      await guildRepository.setContainBot(guild.id, true);
      joined++;
    }
  });

  let syncing = false;

  const syncAllCalendars = async () => {
    if (syncing) return;
    syncing = true;
    try {
      for (const calendar of await calendarRepository.getAll()) {
        try {
          await syncCalendar(readyClient, calendar);
        } catch (error) {
          logger.error({ err: error, calendarId: calendar.id }, 'Calendar sync failed');
        }
      }
    } finally {
      syncing = false;
    }
  };

  void syncAllCalendars();
  setInterval(syncAllCalendars, 5 * 60 * 1000);

  logger.info(
    `Client ready and connected as ${readyClient.user.tag} | Joined: ${joined} | Removed: ${removed}`,
  );
});
