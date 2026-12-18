import { prisma } from '../database/client.js';

export const studentRepository = {
  getAll() {
    return prisma.student.findMany();
  },

  getOrCreate(clientId: string) {
    return prisma.student.upsert({
      where: { clientId },
      update: {},
      create: {
        clientId,
        firstname: '',
        email: '',
        verified: false,
      },
    });
  },

  verify(clientId: string) {
    return prisma.student.update({
      where: { clientId },
      data: {
        verified: true,
      },
    });
  },

  unverify(clientId: string) {
    return prisma.student.update({
      where: { clientId },
      data: {
        verified: false,
      },
    });
  },

  setFirstname(clientId: string, firstname: string) {
    return prisma.student.update({
      where: { clientId },
      data: {
        firstname,
      },
    });
  },

  setEmail(clientId: string, email: string) {
    return prisma.student.update({
      where: { clientId },
      data: {
        email,
      },
    });
  },
};
