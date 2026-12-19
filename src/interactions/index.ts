import { Interaction } from 'discord.js';
import handleCommand from './commands/command.handler.js';
import handleButton from './buttons/button.handler.js';
import handleSelectMenu from './select-menus/select-menu.handler.js';
import handleModal from './modals/modal.handler.js';
import handleAutoComplete from './autocomplete/autocomplete.handler.js';
import logger from '../utils/logger.js';

async function handleInteraction(interaction: Interaction) {
  if (interaction.isChatInputCommand()) await handleCommand(interaction);
  else if (interaction.isButton()) await handleButton(interaction);
  else if (interaction.isStringSelectMenu()) await handleSelectMenu(interaction);
  else if (interaction.isModalSubmit()) await handleModal(interaction);
  else if (interaction.isAutocomplete()) await handleAutoComplete(interaction);
  else logger.debug(`Unknow interaction: ${interaction.type}`);
}

export default handleInteraction;
