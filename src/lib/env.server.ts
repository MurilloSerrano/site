import "server-only";

import { z } from "zod";

const optionalString = z.string().min(1).optional().or(z.literal("").transform(() => undefined));
const optionalUrl = z.string().url().optional().or(z.literal("").transform(() => undefined));

const serverSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: optionalString,
  ANTHROPIC_API_KEY: optionalString,
  ANTHROPIC_MODEL: z.string().min(1).default("claude-opus-5-5"),
  N8N_BASE_URL: optionalUrl,
  N8N_API_KEY: optionalString,
  N8N_WEBHOOK_SECRET: optionalString,
  CREDENTIALS_ENCRYPTION_KEY: optionalString,
});

export type ServerEnv = z.infer<typeof serverSchema>;

let cached: ServerEnv | null = null;

/** Variáveis exclusivas do servidor. Importar em código cliente quebra o build. */
export function serverEnv(): ServerEnv {
  cached ??= serverSchema.parse({
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
    ANTHROPIC_MODEL: process.env.ANTHROPIC_MODEL || undefined,
    N8N_BASE_URL: process.env.N8N_BASE_URL,
    N8N_API_KEY: process.env.N8N_API_KEY,
    N8N_WEBHOOK_SECRET: process.env.N8N_WEBHOOK_SECRET,
    CREDENTIALS_ENCRYPTION_KEY: process.env.CREDENTIALS_ENCRYPTION_KEY,
  });
  return cached;
}

/** Estado de cada provedor externo, sem expor valores. */
export function providerStatus() {
  const env = serverEnv();
  return {
    supabase: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    anthropic: Boolean(env.ANTHROPIC_API_KEY),
    n8n: Boolean(env.N8N_BASE_URL && env.N8N_API_KEY),
  } as const;
}
