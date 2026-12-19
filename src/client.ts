import { Client, GatewayIntentBits } from 'discord.js';
import { LavalinkService } from './services/music/LavalinkService.js';
import { SearchService } from './services/music/SearchService.js';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildVoiceStates,
  ],
});

export const lavalink = new LavalinkService(client);
export const searchService = new SearchService(lavalink);

export default client;
