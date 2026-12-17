import type { Client } from 'discord.js';
import { Settings } from '../config/Settings';

export async function updateSchedule(client: Client) {
  if (!Settings.schedule.enabled) return;

  const channel = await client.channels.fetch(
    Settings.schedule.channelId
  );

  if (!channel?.isTextBased()) return;

  const message = await channel.messages.fetch(
    Settings.schedule.messageId
  );

  await message.edit({
    content: 'Schedule updated!'
  });
}