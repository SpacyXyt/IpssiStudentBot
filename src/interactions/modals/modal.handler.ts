import { MessageFlags, ModalSubmitInteraction } from 'discord.js';
import logger from '../../utils/logger.js';

type ModalHandler = (interaction: ModalSubmitInteraction) => Promise<void>;

const modals = new Map<string, ModalHandler>();

async function handleModal(interaction: ModalSubmitInteraction) {
  const modal = modals.get(interaction.customId);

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
