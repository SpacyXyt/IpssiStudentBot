import {
  ChatInputCommandInteraction,
  EmbedBuilder,
  MessageFlags,
  SlashCommandBuilder,
} from 'discord.js';
import { lavalink } from '../../client.js';

const data = new SlashCommandBuilder()
  .setName('leave')
  .setDescription('Disconnect the bot from the voice channel');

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

  await lavalink.leave(interaction.guildId);

  await interaction.editReply({
    embeds: [
      new EmbedBuilder()
        .setTitle('👋 Left Voice Channel')
        .setDescription('Le bot a quitté le salon vocal.')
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
