import { MessageFlags, ModalSubmitInteraction } from 'discord.js';
import logger from '../../utils/logger.js';
import modalHandlers from './handlers/index.js';

async function handleModal(interaction: ModalSubmitInteraction) {
  const modal = modalHandlers.get(interaction.customId);

  if (!modal) {
    logger.warn(`Unknown Modal: ${interaction.customId}`);

    await interaction.reply({
      content:
        'This modal does not exist, you can report this bug [here](https://github.com/SpacyXyt/IpssiStudentBot/issues).',
      flags: MessageFlags.Ephemeral,
    });

    return;
  }

  await modal(interaction);
}

export default handleModal;
