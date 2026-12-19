import { Events } from 'discord.js';
import client from '../../client.js';
import handleInteraction from '../../interactions/index.js';

client.on(Events.InteractionCreate, async (interaction) => {
  handleInteraction(interaction);
});
