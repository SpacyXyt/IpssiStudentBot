import { Settings } from './config/Settings.js';

export default async function bootstrap() {
  const { default: env } = await import('./config/env.js');
  const { default: client } = await import('./client.js');
  const { default: logger } = await import('./utils/logger.js');
  const { startWebServer } = await import('./web/server.js');

  await import('./events/index.js');

  Settings.load();
  logger.info('Connected to MariaDB successfully');

  await client.login(env.DISCORD_TOKEN);
  await startWebServer(3000);
  logger.info('Dashboard started on http://127.0.0.1:3000/');
}
