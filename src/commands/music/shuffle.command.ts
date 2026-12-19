import {
  ChatInputCommandInteraction,
  EmbedBuilder,
  MessageFlags,
  SlashCommandBuilder,
} from 'discord.js';
import { lavalink } from '../../client.js';

const data = new SlashCommandBuilder()
  .setName('shuffle')
  .setDescription('Shuffle the current queue');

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

  const queue = player.getQueue();

  if (queue.length < 2) {
    await interaction.editReply({
      embeds: [
        new EmbedBuilder()
          .setTitle('🔀 Not Enough Tracks')
          .setDescription('Il faut au moins deux morceaux dans la file pour mélanger.')
          .setColor('#ffaa00')
          .setTimestamp(),
      ],
    });
    return;
  }

  player.shuffle();

  await interaction.editReply({
    embeds: [
      new EmbedBuilder()
        .setTitle('🔀 Queue Shuffled')
        .setDescription(`${queue.length} morceaux ont été mélangés.`)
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
