import 'dotenv/config';
import * as z from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']),
  LOG_LEVEL: z.enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal', 'silent']),

  // Discord
  DISCORD_TOKEN: z.string().trim().min(1),
  DISCORD_CLIENT_ID: z.string().regex(/^\d{17,20}$/),

  // Database
  DATABASE_URL: z.url({ protocol: /^mysql$/ }).min(8),

  // SMTP
  SMTP_HOST: z.string().trim().min(1),
  SMTP_PORT: z.coerce.number().int().positive(),
  SMTP_USER: z.string().trim().min(1),
  SMTP_PASS: z.string().min(1),
  SMTP_FROM: z.string().trim().min(1),

  // Lavalink
  LAVALINK_HOST: z.string().trim().min(1),
  LAVALINK_PORT: z.coerce.number().int().positive(),
  LAVALINK_PASSWORD: z.string().min(1),
  LAVALINK_SECURE: z.coerce.boolean().default(false),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  const invalidVariables = result.error.issues.map((issue) => issue.path[0]);
  throw new Error(`Invalid environment variable: ${invalidVariables.join(', ')}`);
}

export default result.data;
