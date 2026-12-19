import { ChannelType, type Client, DiscordAPIError, RESTJSONErrorCodes } from 'discord.js';
import { calendarRepository } from '../repositories/calendar.repository.js';
import logger from './logger.js';
import {
  buildEventEmbed,
  eventKey,
  fetchEvents,
  formatFooter,
} from '../services/CalendarService.js';

export async function syncCalendar(
  client: Client,
  calendar: { id: number; channelId: string; icsUrl: string },
) {
  const channel = await client.channels.fetch(calendar.channelId).catch(async (error) => {
    // Salon supprimé : on supprime le calendrier
    if (error instanceof DiscordAPIError && error.code === RESTJSONErrorCodes.UnknownChannel) {
      await calendarRepository.delete(calendar.id);
    }
    return null;
  });

  if (channel?.type !== ChannelType.GuildText) return;

  let events;
  try {
    events = await fetchEvents(calendar.icsUrl);
  } catch (error) {
    // En cas d'erreur réseau, on garde les messages existants
    logger.warn({ err: error, calendarId: calendar.id }, 'Failed to fetch ICS');
    return;
  }

  const now = new Date();
  // Du plus lointain (en haut) au plus proche (en bas)
  const desired = events.map((event) => ({ event, key: eventKey(event) })).reverse();
  const desiredKeys = new Set(desired.map((d) => d.key));

  const stored = await calendarRepository.getMessages(calendar.id);
  const kept = [];

  // 1. Supprime les événements passés ou modifiés
  for (const row of stored) {
    if (desiredKeys.has(row.eventKey)) {
      kept.push(row);
    } else {
      await channel.messages.delete(row.messageId).catch(() => {});
      await calendarRepository.deleteMessage(row.id);
    }
  }

  const inSync =
    kept.length === desired.length && kept.every((row, i) => row.eventKey === desired[i]?.key);

  // 2. Nouveaux événements : on reconstruit pour respecter l'ordre
  if (!inSync) {
    for (const row of kept) {
      await channel.messages.delete(row.messageId).catch(() => {});
    }
    await calendarRepository.deleteMessages(calendar.id);

    for (const { event, key } of desired) {
      const footer = formatFooter(event, now);
      const message = await channel.send({ embeds: [buildEventEmbed(event, footer)] });
      await calendarRepository.addMessage(calendar.id, message.id, key, footer);
    }
    return;
  }

  // 3. Mise à jour des footers uniquement s'ils ont changé
  for (const [i, row] of kept.entries()) {
    const event = desired[i]!.event;
    const footer = formatFooter(event, now);
    if (footer === row.footer) continue;

    try {
      await channel.messages.edit(row.messageId, { embeds: [buildEventEmbed(event, footer)] });
      await calendarRepository.updateFooter(row.id, footer);
    } catch {
      // Message supprimé à la main : la prochaine synchro reconstruira le salon
      await calendarRepository.deleteMessage(row.id);
    }
  }
}
