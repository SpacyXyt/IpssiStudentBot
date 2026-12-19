import { ApplicationCommandOptionChoiceData, AutocompleteInteraction } from 'discord.js';
import { searchService } from '../../../client.js';
import logger from '../../../utils/logger.js';

async function handleMusicCompleter(
  interaction: AutocompleteInteraction,
): Promise<ApplicationCommandOptionChoiceData[]> {
  const query = interaction.options.getFocused();

  if (query.length < 2) return [];

  try {
    const results = await searchService.search(query, 10);

    return results.map((track) => ({
      name: `${track.title}`.slice(0, 100),
      value: track.identifier.slice(0, 100),
    }));
  } catch (error) {
    logger.error({ error }, 'Music autocomplete failed');
    return [];
  }
}

export default handleMusicCompleter;
