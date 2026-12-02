/**
 * Limitador simples em memória (janela deslizante por chave).
 * Suficiente para desenvolvimento e instância única. Em produção na Vercel
 * (várias instâncias), troque por um armazenamento compartilhado
 * (ex.: Upstash Redis) mantendo esta mesma interface.
 */
const buckets = new Map<string, number[]>();

export function rateLimit(key: string, { limit, windowMs }: { limit: number; windowMs: number }) {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return { ok: false as const, retryAfterMs: windowMs - (now - hits[0]) };
  }
  hits.push(now);
  buckets.set(key, hits);
  return { ok: true as const, remaining: limit - hits.length };
}

export function __resetRateLimit() {
  buckets.clear();
}
