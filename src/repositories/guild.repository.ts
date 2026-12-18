import { prisma } from '../database/client.js';

export const guildRepository = {
  getAll() {
    return prisma.guilds.findMany();
  },

  getOrCreate(guildId: string) {
    return prisma.guilds.upsert({
      where: { guildId },
      update: {},
      create: {
        guildId,
        name: '',
      },
    });
  },

  setName(guildId: string, name: string) {
    return prisma.guilds.update({
      where: { guildId },
      data: {
        name,
      },
    });
  },

  setVerificationChannelId(guildId: string, verificationChannel: string) {
    return prisma.guilds.upsert({
      where: { guildId },
      update: { verificationChannel },
      create: { guildId, name: '', verificationChannel },
    });
  },

  setContainBot(guildId: string, containBot: boolean) {
    return prisma.guilds.upsert({
      where: { guildId },
      update: { contain_bot: containBot },
      create: { guildId, name: '', contain_bot: containBot },
    });
  },

  getVerificationRoles(guildId: string) {
    return prisma.verification_roles
      .findMany({ where: { guildId } })
      .then((rows) => rows.map((row) => row.roleId));
  },

  addVerificationRoles(guildId: string, roleIds: string[]) {
    return prisma.verification_roles.createMany({
      data: roleIds.map((roleId) => ({ guildId, roleId })),
      skipDuplicates: true,
    });
  },

  removeVerificationRoles(guildId: string, roleIds: string[]) {
    return prisma.verification_roles.deleteMany({
      where: { guildId, roleId: { in: roleIds } },
    });
  },
};
