import { prisma } from '../database/client';

export const settingsRepository = {
  async getAll() {
    return prisma.setting.findMany();
  },

  async set(key: string, value: string) {
    return prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  },
};
