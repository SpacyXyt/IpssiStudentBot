import bootstrap from './bootstrap.js';
import logger from './utils/logger.js';

try {
  await bootstrap();

  process.once('SIGINT', async () => {
    try {
      const { default: shutdown } = await import('./utils/shutdown.js');

      await shutdown();
    } catch {
      logger.error("Bot won't stop !");
      process.exitCode = 1;
    }
  });
} catch (e) {
  logger.debug(`${e}`);
  process.exitCode = 1;
}
