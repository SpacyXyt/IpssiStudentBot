import {
  ChatInputCommandInteraction,
  EmbedBuilder,
  MessageFlags,
  SlashCommandBuilder,
} from 'discord.js';
import { lavalink } from '../../client.js';

const data = new SlashCommandBuilder().setName('queue').setDescription('Show the current queue');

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
  const queue = player.getQueue();

  if (!currentTrack && queue.length === 0) {
    await interaction.editReply({
      embeds: [
        new EmbedBuilder()
          .setTitle('⏹️ Queue Empty')
          .setDescription("Aucun morceau n'est en cours de lecture et la file d'attente est vide.")
          .setColor('#ff0011')
          .setTimestamp(),
      ],
    });
    return;
  }

  const formatDuration = (ms: number) => {
    const total = Math.floor(ms / 1000);
    const min = Math.floor(total / 60);
    const sec = total % 60;
    return `${min}:${sec.toString().padStart(2, '0')}`;
  };

  const embed = new EmbedBuilder().setTitle('📋 Queue').setColor('#00ff80').setTimestamp();

  if (currentTrack) {
    embed.addFields({
      name: '▶️ Now Playing',
      value: `[${currentTrack.title}](${currentTrack.uri ?? ''}) — ${formatDuration(currentTrack.duration ?? 0)}`,
      inline: false,
    });
  }

  if (queue.length > 0) {
    const maxDisplay = 10;
    const displayed = queue.slice(0, maxDisplay);

    const queueList = displayed
      .map((track, index) => {
        const duration = track.duration ? ` — ${formatDuration(track.duration)}` : '';
        return `${index + 1}. [${track.title}](${track.uri ?? ''})${duration}`;
      })
      .join('\n');

    const remaining = queue.length - displayed.length;
    const suffix =
      remaining > 0
        ? `\n\n... et ${remaining} autre${remaining > 1 ? 's' : ''} morceau${remaining > 1 ? 'x' : ''}`
        : '';

    embed.addFields({
      name: `📜 Up Next (${queue.length})`,
      value: queueList + suffix,
      inline: false,
    });
  } else {
    embed.addFields({
      name: '📜 Up Next',
      value: 'Aucun morceau en attente.',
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
