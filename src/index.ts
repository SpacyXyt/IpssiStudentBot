import bootstrap from './bootstrap.js';

try {
  await bootstrap();

  process.once('SIGINT', async () => {
    try {
      const { default: shutdown } = await import('./utils/shutdown.js');

      await shutdown();
    } catch {
      console.error('Failed to shutdown Velora');
      process.exitCode = 1;
    }
  });
} catch (e) {
  console.error(`${e}`);
  process.exitCode = 1;
}
