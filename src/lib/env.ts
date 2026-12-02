import { z } from "zod";

/**
 * Leitura centralizada de variáveis de ambiente.
 * - Variáveis NEXT_PUBLIC_* podem ir para o navegador.
 * - Todas as demais são exclusivas do servidor (veja `serverEnv`).
 * Nenhum valor real é versionado: use .env.local (veja .env.example).
 */

const optionalUrl = z.string().url().optional().or(z.literal("").transform(() => undefined));
const optionalString = z.string().min(1).optional().or(z.literal("").transform(() => undefined));

const publicSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: optionalUrl,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: optionalString,
  NEXT_PUBLIC_APP_URL: optionalUrl,
});

export const publicEnv = publicSchema.parse({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
});

export function isSupabaseConfigured() {
  return Boolean(publicEnv.NEXT_PUBLIC_SUPABASE_URL && publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

/**
 * Modo demonstração: permite navegar pelos painéis sem login, exibindo
 * apenas dados demonstrativos identificados.
 * - Ativado explicitamente com AUTOPILOT_DEMO_MODE=true; ou
 * - automaticamente em desenvolvimento quando o Supabase não está configurado.
 * Em produção, sem Supabase e sem a flag, as rotas protegidas ficam bloqueadas.
 */
export function isDemoMode() {
  if (process.env.AUTOPILOT_DEMO_MODE === "true") return true;
  if (process.env.AUTOPILOT_DEMO_MODE === "false") return false;
  return process.env.NODE_ENV !== "production" && !isSupabaseConfigured();
}
