import { z } from 'zod';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const rawEnvSchema = z.object({
  OPENAI_API_KEY: z.string().optional(),
  SIDEKICK_MAX_CONCURRENCY: z.coerce.number().int().positive().default(3),
  SIDEKICK_RUN_TIMEOUT_MS: z.coerce.number().int().positive().default(180000),
  SIDEKICK_QUEUE_POLL_MS: z.coerce.number().int().positive().default(750),
  SIDEKICK_OBSERVABILITY_ENABLED: z
    .enum(['true', 'false'])
    .default('true')
    .transform((value) => value === 'true'),
  SIDEKICK_ADMIN_EMAILS: z.string().optional(),
  SIDEKICK_LOG_LEVEL: z
    .enum(['debug', 'info', 'warn', 'error'])
    .default('info'),
  SIDEKICK_TRACE_SAMPLING: z.coerce.number().min(0).max(1).default(1),
  SIDEKICK_REDACTION_RULES: z.string().optional(),
});

type RawEnv = z.infer<typeof rawEnvSchema>;

export type AppEnv = RawEnv & {
  OPENAI_API_KEY: string;
  SIDEKICK_OBSERVABILITY_ENABLED: boolean;
};

const DEVELOPMENT_FALLBACK_KEY = 'test-openai-key';

let cachedEnv: AppEnv | null = null;

export function getEnv(): AppEnv {
  if (!cachedEnv) {
    const parsed = rawEnvSchema.parse(process.env);
    const openaiKey = parsed.OPENAI_API_KEY?.trim();

    if (!openaiKey) {
      if (process.env.NODE_ENV === 'production') {
        throw new Error('OPENAI_API_KEY is required');
      }

      console.warn('OPENAI_API_KEY is not set; using development fallback key.');
    }

    cachedEnv = {
      ...parsed,
      OPENAI_API_KEY: openaiKey || DEVELOPMENT_FALLBACK_KEY,
    };
  }

  return cachedEnv;
}
