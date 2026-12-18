import type { Interaction } from 'discord.js';
import { MessageFlags } from 'discord.js';
import logger from '../utils/logger.js';
import handleCommand from './command.handler.js';
import { handleVerification } from './verification.handler.js';

async function handleInteraction(interaction: Interaction) {
  if (interaction.isChatInputCommand()) {
    logger.debug(`Slash command received: ${interaction.commandName}`);
    await handleCommand(interaction);
  } else if (interaction.isButton() || interaction.isModalSubmit()) {
    const handled = await handleVerification(interaction);

    if (!handled) {
      await interaction.reply({ content: 'In development', flags: MessageFlags.Ephemeral });
    }
  } else if (interaction.isStringSelectMenu()) {
    await interaction.reply({ content: 'In development', flags: MessageFlags.Ephemeral });
  } else if (interaction.isAutocomplete()) {
    logger.debug(`Slash command autocomplete received: ${interaction.commandName}`);
    await interaction.respond([]);
  } else {
    logger.debug(`Unknown interaction: ${interaction.type}`);
  }
}

export default handleInteraction;
