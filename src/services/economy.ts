/**
 * Indicadores econômicos — API do Banco Mundial (https://api.worldbank.org), sem chave.
 *
 * Não existe API gratuita e confiável de "custo de vida" (Teleport foi desativada, Numbeo é paga).
 * Usamos o indicador PA.NUS.PPPC.RF (nível de preços = PPC / câmbio de mercado):
 * dividindo o do destino pelo do Brasil temos quantas vezes as coisas custam mais lá,
 * em reais. É uma comparação macro, não um orçamento.
 */
import { DAY, fetchJson } from './http';

type WBRow = { date: string; value: number | null };
type WBResponse = [unknown, WBRow[] | null];

export const INDICATORS = {
  gdpPerCapitaUsd: 'NY.GDP.PCAP.CD',
  inflationPct: 'FP.CPI.TOTL.ZG',
  priceLevelRatio: 'PA.NUS.PPPC.RF',
  unemploymentPct: 'SL.UEM.TOTL.ZS',
} as const;

export type IndicatorKey = keyof typeof INDICATORS;

export async function getIndicator(country: string, key: IndicatorKey) {
  const d = await fetchJson<WBResponse>(
    `https://api.worldbank.org/v2/country/${country}/indicator/${INDICATORS[key]}?format=json&mrnev=1`,
    { ttlMs: 30 * DAY },
  );
  const row = d[1]?.[0];
  return row && row.value != null ? { value: row.value, year: row.date } : null;
}

export interface EconomySnapshot {
  gdpPerCapitaUsd: { value: number; year: string } | null;
  inflationPct: { value: number; year: string } | null;
  unemploymentPct: { value: number; year: string } | null;
  /** Quantas vezes o nível de preços do destino é maior que o do Brasil. */
  priceVsBrazil: number | null;
}

export async function getEconomy(country: string): Promise<EconomySnapshot> {
  const [gdp, infl, unemp, plDest, plBr] = await Promise.allSettled([
    getIndicator(country, 'gdpPerCapitaUsd'),
    getIndicator(country, 'inflationPct'),
    getIndicator(country, 'unemploymentPct'),
    getIndicator(country, 'priceLevelRatio'),
    getIndicator('BR', 'priceLevelRatio'),
  ]);
  const v = <T,>(r: PromiseSettledResult<T>) => (r.status === 'fulfilled' ? r.value : null);
  const dest = v(plDest);
  const br = v(plBr);
  return {
    gdpPerCapitaUsd: v(gdp),
    inflationPct: v(infl),
    unemploymentPct: v(unemp),
    priceVsBrazil: dest && br ? dest.value / br.value : null,
  };
}
