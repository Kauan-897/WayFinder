/**
 * Cliente HTTP compartilhado por todos os serviços de API.
 *
 * - Timeout para não travar a interface se uma API pública cair.
 * - Cache em localStorage com TTL, para respeitar limites das APIs gratuitas
 *   e deixar o site rápido (câmbio muda 1x/dia, dados de país quase nunca).
 */

const PREFIX = 'wf:cache:';

export class ApiError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message);
  }
}

interface CacheEntry<T> {
  savedAt: number;
  data: T;
}

function readCache<T>(key: string, ttlMs: number): T | undefined {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return undefined;
    const entry = JSON.parse(raw) as CacheEntry<T>;
    if (Date.now() - entry.savedAt > ttlMs) return undefined;
    return entry.data;
  } catch {
    return undefined;
  }
}

function writeCache<T>(key: string, data: T) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify({ savedAt: Date.now(), data }));
  } catch {
    /* modo privado / cota cheia: segue sem cache */
  }
}

export const HOUR = 60 * 60 * 1000;
export const DAY = 24 * HOUR;

export async function fetchJson<T>(
  url: string,
  opts: { ttlMs?: number; timeoutMs?: number; cacheKey?: string } = {},
): Promise<T> {
  const { ttlMs = 0, timeoutMs = 8000, cacheKey = url } = opts;

  if (ttlMs > 0) {
    const cached = readCache<T>(cacheKey, ttlMs);
    if (cached !== undefined) return cached;
  }

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
    if (!res.ok) throw new ApiError(`HTTP ${res.status} em ${url}`, res.status);
    const data = (await res.json()) as T;
    if (ttlMs > 0) writeCache(cacheKey, data);
    return data;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(`Falha ao acessar ${url}: ${(err as Error).message}`);
  } finally {
    clearTimeout(timer);
  }
}
