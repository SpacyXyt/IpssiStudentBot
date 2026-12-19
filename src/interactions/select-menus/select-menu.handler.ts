import { MessageFlags, StringSelectMenuInteraction } from 'discord.js';
import logger from '../../utils/logger.js';

type SelectMenuHandler = (interaction: StringSelectMenuInteraction) => Promise<void>;
const menus = new Map<string, SelectMenuHandler>();

async function handleSelectMenu(interaction: StringSelectMenuInteraction) {
  logger.debug(
    {
      customId: interaction.customId,
      values: interaction.values,
    },
    'Select menu interaction received',
  );

  const menu = menus.get(interaction.customId);

  if (!menu) {
    logger.warn(`Unknown men: "${interaction.customId}"`);

    await interaction.reply({
      content:
        'This menu interaction does not exist, you can report this bug [here](https://github.com/SpacyXyt/IpssiStudentBot/issues).',
      flags: MessageFlags.Ephemeral,
    });

    return;
  }

  await menu(interaction);
}

export default handleSelectMenu;
