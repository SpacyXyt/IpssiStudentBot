import { EmbedBuilder } from 'discord.js';

interface StoppedEmbedOptions {
  musicName: string;
  url: string;
  thumbnail?: string;
}

export const StoppedEmbed = ({ musicName, url, thumbnail }: StoppedEmbedOptions): EmbedBuilder => {
  const embed = new EmbedBuilder()
    .setTitle('⏹️ Stopped')
    .setDescription(`[${musicName}](${url}) has been stopped.`)
    .setColor('#ff0011')
    .setTimestamp();

  if (thumbnail) {
    embed.setThumbnail(thumbnail);
  }

  return embed;
};
