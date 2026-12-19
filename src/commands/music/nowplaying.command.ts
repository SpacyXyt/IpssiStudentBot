import {
  ChatInputCommandInteraction,
  EmbedBuilder,
  MessageFlags,
  SlashCommandBuilder,
} from 'discord.js';
import { lavalink } from '../../client.js';
import { PlayingEmbed } from '../../embeds/music/startMusic.js';

const data = new SlashCommandBuilder()
  .setName('nowplaying')
  .setDescription('Show the currently playing track');

async function execute(interaction: ChatInputCommandInteraction) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  if (!interaction.inGuild()) {
    await interaction.editReply('This command is reserved for guilds.');
    return;
  }

  const player = lavalink.getPlayer(interaction.guildId);

  if (!player) {
    await interaction.editReply({
      embeds: [
        new EmbedBuilder()
          .setTitle('❌ No Player')
          .setDescription('Aucun lecteur actif dans ce serveur.')
          .setColor('#ff0011')
          .setTimestamp(),
      ],
    });
    return;
  }

  const currentTrack = player.getCurrentTrack();

  if (!currentTrack) {
    await interaction.editReply({
      embeds: [
        new EmbedBuilder()
          .setTitle('⏹️ Nothing Playing')
          .setDescription("Aucun morceau n'est en cours de lecture.")
          .setColor('#ff0011')
          .setTimestamp(),
      ],
    });
    return;
  }

  await interaction.editReply({
    embeds: [
      PlayingEmbed({
        musicName: currentTrack.title,
        listener: player.getListener(),
        url: currentTrack.uri ?? '',
        duration: currentTrack.duration,
        volume: player.getVolume(),
        thumbnail: currentTrack.artworkUrl ?? '',
      }),
    ],
  });
  return;
}

export default {
  data,
  execute,
};
