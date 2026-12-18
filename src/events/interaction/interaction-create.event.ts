import { Events, MessageFlags } from 'discord.js';
import client from '../../client.js';
import handleInteraction from '../../handlers/interaction.handler.js';
import logger from '../../utils/logger.js';

client.on(Events.InteractionCreate, async (interaction) => {
  try {
    await handleInteraction(interaction);
  } catch (error) {
    logger.error({ err: error }, 'Interaction handling failed');

    if (!interaction.isRepliable()) return;

    try {
      if (interaction.deferred || interaction.replied)
        await interaction.followUp({
          flags: MessageFlags.Ephemeral,
          content: 'An error occurred while processing your interaction.',
        });
      else
        await interaction.reply({
          flags: MessageFlags.Ephemeral,
          content: 'An error occurred while processing your interaction.',
        });
    } catch (error) {
      logger.warn({ err: error }, 'Discord API error');
    }
  }
});
