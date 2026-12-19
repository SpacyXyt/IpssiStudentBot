import { ButtonInteraction, MessageFlags } from 'discord.js';
import logger from '../../utils/logger.js';

type ButtonHandler = (interaction: ButtonInteraction) => Promise<void>;

const buttons = new Map<string, ButtonHandler>();

async function handleButton(interaction: ButtonInteraction) {
  const handler = buttons.get(interaction.customId);

  if (!handler) {
    logger.warn(`An button interaction handler doesn't have handler: ${interaction.customId}`);

    await interaction.reply({
      content:
        'This button does not exist, you can report this bug [here](https://github.com/SpacyXyt/IpssiStudentBot/issues).',
      flags: MessageFlags.Ephemeral,
    });

    return;
  }
}

export default handleButton;
