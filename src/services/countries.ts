/**
 * Dados gerais do país de destino — REST Countries (https://restcountries.com), sem chave.
 * Bandeiras: FlagCDN (https://flagcdn.com), imagens reais por sigla ISO.
 */
import { DAY, fetchJson } from './http';

export interface CountryInfo {
  code: string;
  name: string;
  officialName: string;
  capital: string;
  capitalLatLng?: [number, number];
  region: string;
  population: number;
  languages: string[];
  currencies: { code: string; name: string; symbol: string }[];
  timezones: string[];
  callingCode: string;
  drivingSide: string;
  flagUrl: string;
}

interface RCResponse {
  cca2: string;
  name: { common: string; official: string };
  translations?: { por?: { common: string; official: string } };
  capital?: string[];
  capitalInfo?: { latlng?: [number, number] };
  region: string;
  population: number;
  languages?: Record<string, string>;
  currencies?: Record<string, { name: string; symbol: string }>;
  timezones: string[];
  idd?: { root?: string; suffixes?: string[] };
  car?: { side: string };
  flags: { svg: string };
}

const FIELDS =
  'cca2,name,translations,capital,capitalInfo,region,population,languages,currencies,timezones,idd,car,flags';

export async function getCountry(code: string): Promise<CountryInfo> {
  // O endpoint /alpha devolve um objeto (ou um array de 1 item, dependendo da versão).
  const raw = await fetchJson<RCResponse | RCResponse[]>(
    `https://restcountries.com/v3.1/alpha/${code}?fields=${FIELDS}`,
    { ttlMs: 7 * DAY },
  );
  const c = Array.isArray(raw) ? raw[0] : raw;
  return {
    code: c.cca2,
    name: c.translations?.por?.common ?? c.name.common,
    officialName: c.translations?.por?.official ?? c.name.official,
    capital: c.capital?.[0] ?? '—',
    capitalLatLng: c.capitalInfo?.latlng,
    region: c.region,
    population: c.population,
    languages: Object.entries(c.languages ?? {}).map(([iso, en]) => ptName('language', iso) ?? en),
    currencies: Object.entries(c.currencies ?? {}).map(([code, v]) => ({ code, symbol: v.symbol, name: ptName('currency', code) ?? v.name })),
    timezones: c.timezones,
    callingCode: (c.idd?.root ?? '') + (c.idd?.suffixes?.length === 1 ? c.idd.suffixes[0] : ''),
    drivingSide: c.car?.side === 'left' ? 'mão inglesa (esquerda)' : 'direita',
    flagUrl: c.flags.svg,
  };
}

export function flagUrl(code: string, width: 20 | 40 | 80 | 160 = 40) {
  return `https://flagcdn.com/w${width}/${code.toLowerCase()}.png`;
}

/** A API devolve nomes em inglês; o Intl do navegador traduz para português quando conhece o código. */
function ptName(type: 'language' | 'currency', code: string) {
  try {
    const name = new Intl.DisplayNames(['pt-BR'], { type }).of(code);
    return name && name.toLowerCase() !== code.toLowerCase() ? name : undefined;
  } catch {
    return undefined;
  }
}
