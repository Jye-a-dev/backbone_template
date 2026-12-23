import { z } from 'zod';

const EnvSchema = z.object({
  VITE_APP_URL: z.url({ message: 'VITE_APP_URL must be a valid URL' }),
  VITE_API_BASE_URL: z.url({ message: 'VITE_API_BASE_URL must be a valid URL' }),
  MODE: z.string().min(1),
  DEV: z.boolean(),
  PROD: z.boolean(),
});

export type AppEnv = z.infer<typeof EnvSchema>;

function parseEnv(): AppEnv {
  const result = EnvSchema.safeParse({
    VITE_APP_URL: import.meta.env.VITE_APP_URL,
    VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
    MODE: import.meta.env.MODE,
    DEV: import.meta.env.DEV,
    PROD: import.meta.env.PROD,
  });

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid environment configuration:\n${details}`);
  }

  return result.data;
}

export const env: AppEnv = parseEnv();
