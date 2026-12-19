import {
  ChatInputCommandInteraction,
  EmbedBuilder,
  MessageFlags,
  SlashCommandBuilder,
} from 'discord.js';
import { lavalink } from '../../client.js';
import { StoppedEmbed } from '../../embeds/music/stopMusic.js';

const data = new SlashCommandBuilder().setName('stop').setDescription('Stop the active playlist');

async function execute(interaction: ChatInputCommandInteraction) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  if (!interaction.guildId) return;
  const player = lavalink.getPlayer(interaction.guildId);

  if (!player) {
    await interaction.editReply({
      embeds: [
        new EmbedBuilder()
          .setTitle('❌ No Player')
          .setDescription('Aucun lecteur actif dans ce serveur.')
          .setColor('#ff0011'),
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
          .setColor('#ff0011'),
      ],
    });
    return;
  }

  await player.stop();

  await interaction.editReply({
    embeds: [
      StoppedEmbed({
        musicName: currentTrack.title,
        url: currentTrack.uri ?? '',
        thumbnail: currentTrack.artworkUrl ?? '',
      }),
    ],
  });
}

export default {
  data,
  execute,
};
