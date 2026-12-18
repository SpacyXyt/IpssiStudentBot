import { REST, Routes } from 'discord.js';
import env from '../config/env.js';
import logger from '../utils/logger.js';
import commands from '../commands/index.js';
import { guildRepository } from '../repositories/guild.repository.js';
import { prisma } from '../database/client.js';

const rest = new REST({ version: '10' });

rest.setToken(env.DISCORD_TOKEN);

try {
  await prisma.$connect();
} catch {
  logger.error('Unable to connect to MariaDB');
  process.exit(1);
}

const guilds = await guildRepository.getAll();
let route;

const body = [...commands.values()].map((command) => command.data.toJSON());

for (const guild of guilds) {
  if (!guild.contain_bot) continue;

  try {
    route = Routes.applicationGuildCommands(env.DISCORD_CLIENT_ID, guild.guildId);

    await rest.put(route, {
      body,
    });

    logger.info(`${commands.size} commands registered on ${guild.name}.`);
  } catch (error) {
    logger.fatal({ err: error }, `Registering commands failed on ${guild.name}.`);
    process.exitCode = 1;
  }
}

await prisma.$disconnect();
