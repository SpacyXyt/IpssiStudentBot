import {
  ChatInputCommandInteraction,
  EmbedBuilder,
  MessageFlags,
  SlashCommandBuilder,
} from 'discord.js';
import { lavalink } from '../../client.js';

const data = new SlashCommandBuilder()
  .setName('volume')
  .setDescription('Set the player volume (0-100)')
  .addIntegerOption((option) =>
    option
      .setName('level')
      .setDescription('Volume level (0-100)')
      .setMinValue(0)
      .setMaxValue(100)
      .setRequired(true),
  );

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

  const level = interaction.options.getInteger('level', true);

  await player.setVolume(level);

  await interaction.editReply({
    embeds: [
      new EmbedBuilder()
        .setTitle('🔊 Volume')
        .setDescription(`Le volume est réglé à **${level}%**.`)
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
