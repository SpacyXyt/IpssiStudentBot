import {
  ChatInputCommandInteraction,
  EmbedBuilder,
  MessageFlags,
  SlashCommandBuilder,
} from 'discord.js';
import { lavalink } from '../../client.js';

const data = new SlashCommandBuilder()
  .setName('pause')
  .setDescription('Pause the currently playing track');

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

  if (player.isPaused()) {
    await interaction.editReply({
      embeds: [
        new EmbedBuilder()
          .setTitle('⏸️ Already Paused')
          .setDescription('Le morceau est déjà en pause.')
          .setColor('#ffaa00')
          .setTimestamp(),
      ],
    });
    return;
  }

  await player.pause();

  await interaction.editReply({
    embeds: [
      new EmbedBuilder()
        .setTitle('⏸️ Paused')
        .setDescription(`[${currentTrack.title}](${currentTrack.uri ?? ''}) est en pause.`)
        .setColor('#ffaa00')
        .setTimestamp(),
    ],
  });
}

export default {
  data,
  execute,
};
