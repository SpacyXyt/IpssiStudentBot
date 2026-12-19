import { EmbedBuilder } from 'discord.js';

interface PlayingEmbedOptions {
  musicName: string;
  url: string;
  listener: number;
  duration?: number; // en ms
  position?: number; // en ms
  volume?: number; // 0-100
  paused?: boolean;
  thumbnail?: string;
}

export const PlayingEmbed = ({
  musicName,
  url,
  listener,
  duration,
  position,
  volume,
  paused,
  thumbnail,
}: PlayingEmbedOptions): EmbedBuilder => {
  const embed = new EmbedBuilder()
    .setTitle(paused ? '⏸️ Paused' : '🎵 Now Playing')
    .setDescription(`[${musicName}](${url})`)
    .addFields({ name: 'Listeners', value: `${listener}`, inline: true })
    .setColor(paused ? '#ffaa00' : '#00ff80')
    .setTimestamp();

  if (volume !== undefined) {
    embed.addFields({ name: 'Volume', value: `${volume}%`, inline: true });
  }

  if (duration !== undefined && position !== undefined) {
    const format = (ms: number) => {
      const total = Math.floor(ms / 1000);
      const min = Math.floor(total / 60);
      const sec = total % 60;
      return `${min}:${sec.toString().padStart(2, '0')}`;
    };

    const barLength = 20;
    const progress = duration > 0 ? Math.floor((position / duration) * barLength) : 0;
    const bar = '▬'.repeat(progress) + '🔘' + '▬'.repeat(Math.max(0, barLength - progress));

    embed.addFields({
      name: 'Progress',
      value: `${bar}\n${format(position)} / ${format(duration)}`,
      inline: false,
    });
  }

  if (thumbnail) {
    embed.setThumbnail(thumbnail);
  }

  return embed;
};
