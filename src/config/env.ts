import 'dotenv/config';
import * as z from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']),
  LOG_LEVEL: z.enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal', 'silent']),
  DISCORD_TOKEN: z.string().trim().min(1),
  DATABASE_URL: z
    .url({
      protocol: /^mysql$/,
    })
    .min(8),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  const invalidVariables = result.error.issues.map((issue) => issue.path[0]);
  throw new Error(`Invalid environment variable: ${invalidVariables.join(', ')}`);
}

export default result.data;
