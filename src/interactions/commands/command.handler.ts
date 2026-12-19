import { ChatInputCommandInteraction, MessageFlags } from 'discord.js';
import commands from '../../commands/index.js';
import logger from '../../utils/logger.js';

async function handleCommand(interaction: ChatInputCommandInteraction) {
  const command = commands.get(interaction.commandName);

  if (!command) {
    logger.warn(`Unknown command executed "${interaction.commandName}"`);

    await interaction.reply({
      content:
        'This command does not exist, you can report this bug [here](https://github.com/SpacyXyt/IpssiStudentBot/issues).',
      flags: MessageFlags.Ephemeral,
    });

    return;
  }

  await command.execute(interaction);
}

export default handleCommand;
