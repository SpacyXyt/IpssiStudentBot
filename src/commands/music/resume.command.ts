import {
  ChatInputCommandInteraction,
  EmbedBuilder,
  MessageFlags,
  SlashCommandBuilder,
} from 'discord.js';
import { lavalink } from '../../client.js';

const data = new SlashCommandBuilder().setName('resume').setDescription('Resume the paused track');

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

  if (!player.isPaused()) {
    await interaction.editReply({
      embeds: [
        new EmbedBuilder()
          .setTitle('▶️ Not Paused')
          .setDescription("Le morceau n'est pas en pause.")
          .setColor('#ffaa00')
          .setTimestamp(),
      ],
    });
    return;
  }

  await player.resume();

  await interaction.editReply({
    embeds: [
      new EmbedBuilder()
        .setTitle('▶️ Resumed')
        .setDescription(`[${currentTrack.title}](${currentTrack.uri ?? ''}) reprend.`)
        .setColor('#00ff80')
        .setTimestamp(),
    ],
  });
  return;
}

export default {
  data,
  execute,
};
