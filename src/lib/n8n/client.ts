import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

import { serverEnv } from "@/lib/env.server";

/**
 * Cliente da API REST do n8n. Preparado para a etapa de integração:
 * nenhuma chamada é feita enquanto N8N_BASE_URL e N8N_API_KEY não existirem.
 */
export class N8nNotConfiguredError extends Error {
  constructor() {
    super("n8n não configurado. Defina N8N_BASE_URL e N8N_API_KEY no servidor.");
    this.name = "N8nNotConfiguredError";
  }
}

export function isN8nConfigured() {
  const env = serverEnv();
  return Boolean(env.N8N_BASE_URL && env.N8N_API_KEY);
}

async function n8nFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const env = serverEnv();
  if (!env.N8N_BASE_URL || !env.N8N_API_KEY) throw new N8nNotConfiguredError();

  const res = await fetch(new URL(`/api/v1${path}`, env.N8N_BASE_URL), {
    ...init,
    headers: { "X-N8N-API-KEY": env.N8N_API_KEY, "Content-Type": "application/json", ...init.headers },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`n8n respondeu ${res.status} em ${path}`);
  return (await res.json()) as T;
}

export const n8n = {
  listWorkflows: () => n8nFetch<{ data: Array<{ id: string; name: string; active: boolean }> }>("/workflows"),
  getExecution: (id: string) => n8nFetch<{ id: string; status: string; finished: boolean }>(`/executions/${id}`),
};

/**
 * Valida a assinatura HMAC-SHA256 enviada pelo n8n nos webhooks de retorno
 * (cabeçalho x-autopilot-signature). Comparação em tempo constante.
 */
export function verifyWebhookSignature(rawBody: string, signature: string | null): boolean {
  const secret = serverEnv().N8N_WEBHOOK_SECRET;
  if (!secret || !signature) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature.replace(/^sha256=/, ""));
  return a.length === b.length && timingSafeEqual(a, b);
}
