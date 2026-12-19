import type { ApplicationCommandOptionChoiceData, AutocompleteInteraction } from 'discord.js';
import handleMusicCompleter from './music.completer.js';

type AutoCompleteHandler = (
  interaction: AutocompleteInteraction,
) => Promise<ApplicationCommandOptionChoiceData[]>;
const completers = new Map<string, AutoCompleteHandler>();

completers.set('play', handleMusicCompleter);

export default completers;
