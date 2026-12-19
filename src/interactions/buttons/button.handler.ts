import { ButtonInteraction, MessageFlags } from 'discord.js';
import logger from '../../utils/logger.js';
import buttonsHandlers from './handlers/index.js';

async function handleButton(interaction: ButtonInteraction) {
  const handler = buttonsHandlers.get(interaction.customId);

  if (!handler) {
    logger.warn(`An button interaction handler doesn't have handler: ${interaction.customId}`);

    await interaction.reply({
      content:
        'This button does not exist, you can report this bug [here](https://github.com/SpacyXyt/IpssiStudentBot/issues).',
      flags: MessageFlags.Ephemeral,
    });

    return;
  }

  await handler(interaction);
}

export default handleButton;
