import {
  ChatInputCommandInteraction,
  EmbedBuilder,
  MessageFlags,
  SlashCommandBuilder,
} from 'discord.js';
import { lavalink, searchService } from '../../client.js';
import logger from '../../utils/logger.js';
import { PlayingEmbed } from '../../embeds/music/startMusic.js';

const data = new SlashCommandBuilder()
  .setName('play')
  .setDescription('Search and add music to queue')
  .addStringOption((option) =>
    option
      .setName('music')
      .setDescription('Name of the music you want to play')
      .setAutocomplete(true)
      .setRequired(true),
  );

async function execute(interaction: ChatInputCommandInteraction) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  if (!interaction.inGuild()) {
    await interaction.editReply('This command is reserved for guilds.');
    return;
  }

  const member = await interaction.guild?.members.fetch(interaction.user.id);

  if (!member?.voice.channel) {
    await interaction.editReply('Join a voice channel before launching music.');
    return;
  }

  const voiceChannel = member.voice.channel;
  const musicName = interaction.options.getString('music') ?? '';
  const metadata = await searchService.searchOne(musicName);

  if (!metadata) {
    logger.warn(`Can't play song ${musicName} no metadata.`);

    await interaction.editReply({
      content:
        'An error occured while starting your song, you can report this bug [here](https://github.com/SpacyXyt/IpssiStudentBot/issues). Code: A',
    });

    return;
  }

  const player = await lavalink.createPlayer(interaction.guildId, voiceChannel.id);
  if (!player) {
    logger.warn(`Can't play song ${musicName} no metadata.`);

    await interaction.editReply({
      content:
        'An error occured while starting your song, you can report this bug [here](https://github.com/SpacyXyt/IpssiStudentBot/issues). Code: B',
    });

    return;
  }
  const alreadyPlaying = player.getCurrentTrack() !== null;
  await player.addToQueue(metadata);

  if (alreadyPlaying) {
    await interaction.editReply(`**${metadata.title}** a été ajouté à la file d'attente.`);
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
        listener: voiceChannel.members.size,
        url: currentTrack.uri ?? '',
        duration: currentTrack.duration,
        volume: player.getVolume(),
        thumbnail: currentTrack.artworkUrl ?? '',
      }),
    ],
  });
}

export default {
  data,
  execute,
};
