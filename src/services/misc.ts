/**
 * APIs complementares do Guia do Destino (todas sem chave, todas com CORS liberado):
 * - Nager.Date: feriados nacionais (bom para planejar a data de embarque e atendimento consular).
 * - Open-Meteo: clima atual na capital. ATENÇÃO: plano gratuito é só para uso NÃO comercial;
 *   com assinatura paga é preciso contratar o plano comercial deles ou trocar de API.
 * - Wikipedia (pt): resumo do país para o banner do guia.
 */
import { DAY, HOUR, fetchJson } from './http';

export interface Holiday {
  date: string;
  localName: string;
  name: string;
  global: boolean;
}

export async function getHolidays(country: string, year = new Date().getFullYear()) {
  const list = await fetchJson<Holiday[]>(
    `https://date.nager.at/api/v3/PublicHolidays/${year}/${country}`,
    { ttlMs: 30 * DAY },
  );
  return list.filter((h) => h.global);
}

/** Próximos feriados a partir de hoje (busca o ano seguinte se precisar). */
export async function getUpcomingHolidays(country: string, count = 5) {
  const y = new Date().getFullYear();
  const [a, b] = await Promise.allSettled([getHolidays(country, y), getHolidays(country, y + 1)]);
  const all = [a, b].flatMap((r) => (r.status === 'fulfilled' ? r.value : []));
  const today = new Date().toISOString().slice(0, 10);
  return all.filter((h) => h.date >= today).slice(0, count);
}

export interface Weather {
  temperature: number;
  apparent: number;
  code: number;
}

export async function getWeather(lat: number, lon: number): Promise<Weather> {
  const d = await fetchJson<{
    current: { temperature_2m: number; apparent_temperature: number; weather_code: number };
  }>(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,weather_code&timezone=auto`,
    { ttlMs: HOUR },
  );
  return {
    temperature: d.current.temperature_2m,
    apparent: d.current.apparent_temperature,
    code: d.current.weather_code,
  };
}

export function weatherLabel(code: number) {
  if (code === 0) return 'Céu limpo';
  if (code <= 3) return 'Parcialmente nublado';
  if (code <= 48) return 'Neblina';
  if (code <= 67) return 'Chuva';
  if (code <= 77) return 'Neve';
  if (code <= 82) return 'Pancadas de chuva';
  return 'Tempestade';
}

export async function getWikiSummary(title: string) {
  const d = await fetchJson<{ extract: string; content_urls?: { desktop?: { page: string } } }>(
    `https://pt.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`,
    { ttlMs: 7 * DAY },
  );
  return { extract: d.extract, url: d.content_urls?.desktop?.page };
}
