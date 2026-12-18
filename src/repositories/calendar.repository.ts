import { prisma } from '../database/client.js';

export const calendarRepository = {
  getAll() {
    return prisma.calendars.findMany();
  },

  getByGuild(guildId: string) {
    return prisma.calendars.findMany({ where: { guildId } });
  },

  getByChannel(channelId: string) {
    return prisma.calendars.findUnique({ where: { channelId } });
  },

  create(data: { guildId: string; channelId: string; name: string; icsUrl: string }) {
    return prisma.calendars.create({ data });
  },

  delete(id: number) {
    return prisma.calendars.deleteMany({ where: { id } });
  },

  getMessages(calendarId: number) {
    return prisma.calendar_messages.findMany({ where: { calendarId }, orderBy: { id: 'asc' } });
  },

  addMessage(calendarId: number, messageId: string, eventKey: string, footer: string) {
    return prisma.calendar_messages.create({ data: { calendarId, messageId, eventKey, footer } });
  },

  updateFooter(id: number, footer: string) {
    return prisma.calendar_messages.update({ where: { id }, data: { footer } });
  },

  deleteMessage(id: number) {
    return prisma.calendar_messages.deleteMany({ where: { id } });
  },

  deleteMessages(calendarId: number) {
    return prisma.calendar_messages.deleteMany({ where: { calendarId } });
  },
};
