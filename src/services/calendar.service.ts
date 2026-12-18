import { createHash } from 'node:crypto';
import { EmbedBuilder } from 'discord.js';
import ical, { type VEvent } from 'node-ical';

export const MAX_EVENTS = 10;

export interface CalendarEvent {
  uid: string;
  title: string;
  start: Date;
  end: Date;
  location: string;
  description: string;
  allDay: boolean;
}

// node-ical renvoie parfois { val, params } au lieu d'une string
const text = (value: unknown): string => {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object' && 'val' in value) return String(value.val);
  return '';
};

export async function fetchEvents(url: string): Promise<CalendarEvent[]> {
  const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const data = ical.sync.parseICS(await response.text());
  const now = new Date();
  const horizon = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
  const events: CalendarEvent[] = [];

  const push = (item: VEvent, start: Date, end: Date) => {
    if (end <= now) return; // événement passé
    events.push({
      uid: item.uid,
      title: text(item.summary) || 'Sans titre',
      start,
      end,
      location: text(item.location),
      description: text(item.description),
      allDay: item.datetype === 'date',
    });
  };

  for (const item of Object.values(data)) {
    if (!item || item.type !== 'VEVENT') continue;
    const event = item as VEvent;
    const start = event.start;
    const end = event.end ?? start;
    const duration = end.getTime() - start.getTime();

    if (event.rrule) {
      // Événements récurrents : on déplie les occurrences à venir
      const excluded = new Set(Object.values(event.exdate ?? {}).map((d) => (d as Date).getTime()));
      const from = new Date(now.getTime() - duration);

      for (const date of event.rrule.between(from, horizon, true)) {
        if (excluded.has(date.getTime())) continue;
        push(event, date, new Date(date.getTime() + duration));
      }
    } else {
      push(event, start, end);
    }
  }

  return events.sort((a, b) => a.start.getTime() - b.start.getTime()).slice(0, MAX_EVENTS);
}

export function eventKey(event: CalendarEvent) {
  return createHash('sha1')
    .update(
      [
        event.uid,
        event.start.getTime(),
        event.end.getTime(),
        event.title,
        event.location,
        event.description,
      ].join('|'),
    )
    .digest('hex');
}

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;

// Minutes / heures / jours / mois selon le temps restant
export function formatFooter(event: CalendarEvent, now = new Date()) {
  if (event.start <= now) return 'En cours';

  const minutes = Math.max(1, Math.ceil((event.start.getTime() - now.getTime()) / 60_000));
  if (minutes < 60) return `Dans ${plural(minutes, 'minute')}`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Dans ${plural(hours, 'heure')}`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `Dans ${plural(days, 'jour')}`;

  return `Dans ${Math.floor(days / 30)} mois`;
}

export function buildEventEmbed(event: CalendarEvent, footer: string) {
  const startTs = Math.floor(event.start.getTime() / 1000);
  const endTs = Math.floor(event.end.getTime() / 1000);

  const lines = [
    event.allDay
      ? `📅 <t:${startTs}:D> (toute la journée)`
      : `📅 <t:${startTs}:F>\n⏱️ Fin : <t:${endTs}:t>`,
  ];
  if (event.location) lines.push(`📍 ${event.location.slice(0, 200)}`);
  if (event.description) lines.push('', event.description.slice(0, 500));

  return new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle(event.title.slice(0, 256))
    .setDescription(lines.join('\n'))
    .setFooter({ text: footer });
}
