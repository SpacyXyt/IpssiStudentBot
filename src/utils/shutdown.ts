async function shutdown() {
  const { default: client } = await import('../client.js');
  const { default: logger } = await import('./logger.js');
  const { prisma } = await import('../database/client.js');

  try {
    await client.destroy();
  } finally {
    await prisma.$disconnect();  
  }
  logger.info('Discord client and Prisma closed.');
}

export default shutdown;
