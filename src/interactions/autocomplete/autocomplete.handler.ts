import { type AutocompleteInteraction } from 'discord.js';
import logger from '../../utils/logger.js';
import completers from './completers/index.js';

async function handleAutoComplete(interaction: AutocompleteInteraction) {
  const name = interaction.commandName;
  const completer = completers.get(name);

  if (!completer) {
    logger.warn(`Unknown AutoComplete: ${interaction.commandName}`);

    return;
  }

  try {
    const values = await completer(interaction);

    if (!interaction.responded) {
      await interaction.respond(values);
    }
  } catch (error) {
    logger.error({ error }, 'Autocomplete error');

    if (!interaction.responded) {
      try {
        await interaction.respond([]);
      } catch {
        // Interaction expirée ou déjà traitée
      }
    }
  }
}

export default handleAutoComplete;
