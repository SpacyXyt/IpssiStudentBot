import {
  ChatInputCommandInteraction,
  EmbedBuilder,
  MessageFlags,
  SlashCommandBuilder,
} from 'discord.js';
import { lavalink } from '../../client.js';

const data = new SlashCommandBuilder()
  .setName('skip')
  .setDescription('Skip the currently playing track');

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

  await player.skip();
  const nextTrack = player.getCurrentTrack();

  const embed = new EmbedBuilder()
    .setTitle('⏭️ Skipped')
    .setDescription(`[${currentTrack.title}](${currentTrack.uri ?? ''}) a été passé.`)
    .setColor('#00ff80')
    .setTimestamp();

  if (nextTrack) {
    embed.addFields({
      name: '▶️ Now Playing',
      value: `[${nextTrack.title}](${nextTrack.uri ?? ''})`,
      inline: false,
    });
  } else {
    embed.addFields({
      name: '📜 Queue',
      value: "File d'attente vide.",
      inline: false,
    });
  }

  await interaction.editReply({ embeds: [embed] });
  return;
}

export default {
  data,
  execute,
};
