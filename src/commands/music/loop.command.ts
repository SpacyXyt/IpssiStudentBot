import {
  ChatInputCommandInteraction,
  EmbedBuilder,
  MessageFlags,
  SlashCommandBuilder,
} from 'discord.js';
import { lavalink } from '../../client.js';

const data = new SlashCommandBuilder()
  .setName('loop')
  .setDescription('Cycle through loop modes (off → track → queue)');

async function execute(interaction: ChatInputCommandInteraction) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  if (!interaction.inGuild()) {
    await interaction.editReply('This command is reserved for guilds.');
    return;
  }

  const player = lavalink.getPlayer(interaction.guildId);

  if (!player) {
    await interaction.editReply({
      content: 'Please launch the music before looping it.',
    });
    return;
  }

  const mode = player.loop();

  const labels: Record<string, string> = {
    off: '➡️ Loop disabled',
    track: '🔂 Looping current track',
    queue: '🔁 Looping queue',
  };

  await interaction.editReply({
    embeds: [
      new EmbedBuilder()
        .setTitle('🔁 Loop Mode')
        .setDescription(labels[mode] ?? 'Unknown mode')
        .setColor(mode === 'off' ? '#888888' : '#00ff80')
        .setTimestamp(),
    ],
  });

  return;
}

export default {
  data,
  execute,
};
