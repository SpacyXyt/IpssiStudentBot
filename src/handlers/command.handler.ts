import { MessageFlags, type ChatInputCommandInteraction } from 'discord.js';
import logger from '../utils/logger.js';
import commands from '../commands/index.js';


async function handleCommand(interaction: ChatInputCommandInteraction) {
  const command = commands.get(interaction.commandName);

  if (!command) {
    logger.warn(`Unknown command: ${interaction.commandName}`);

    await interaction.reply({
      content: 'Unknown command.',
      flags: MessageFlags.Ephemeral,
    });

    return;
  }

  await command.execute(interaction);
}

export default handleCommand;
