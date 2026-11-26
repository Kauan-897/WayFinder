export interface CurrencyMeta {
  code: string;
  symbol: string;
  name: string;
  countryCode: string;
  countryName: string;
  decimals: number;
}

export const CURRENCIES: Record<string, CurrencyMeta> = {
  BRL: {
    code: 'BRL',
    symbol: 'R$',
    name: 'Real Brasileiro',
    countryCode: 'BR',
    countryName: 'Brasil',
    decimals: 2,
  },
  USD: {
    code: 'USD',
    symbol: 'US$',
    name: 'Dólar Americano',
    countryCode: 'US',
    countryName: 'Estados Unidos',
    decimals: 2,
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    name: 'Euro',
    countryCode: 'PT',
    countryName: 'Zona do Euro',
    decimals: 2,
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    name: 'Libra Esterlina',
    countryCode: 'GB',
    countryName: 'Reino Unido',
    decimals: 2,
  },
  CAD: {
    code: 'CAD',
    symbol: 'C$',
    name: 'Dólar Canadense',
    countryCode: 'CA',
    countryName: 'Canadá',
    decimals: 2,
  },
  AUD: {
    code: 'AUD',
    symbol: 'A$',
    name: 'Dólar Australiano',
    countryCode: 'AU',
    countryName: 'Austrália',
    decimals: 2,
  },
  CHF: {
    code: 'CHF',
    symbol: 'CHF',
    name: 'Franco Suíço',
    countryCode: 'CH',
    countryName: 'Suíça',
    decimals: 2,
  },
  JPY: {
    code: 'JPY',
    symbol: '¥',
    name: 'Iene Japonês',
    countryCode: 'JP',
    countryName: 'Japão',
    decimals: 0,
  },
  KRW: {
    code: 'KRW',
    symbol: '₩',
    name: 'Won Sul-Coreano',
    countryCode: 'KR',
    countryName: 'Coreia do Sul',
    decimals: 0,
  },
  AED: {
    code: 'AED',
    symbol: 'AED',
    name: 'Dirham dos Emirados',
    countryCode: 'AE',
    countryName: 'Emirados Árabes',
    decimals: 2,
  },
  SEK: {
    code: 'SEK',
    symbol: 'kr',
    name: 'Coroa Sueca',
    countryCode: 'SE',
    countryName: 'Suécia',
    decimals: 2,
  },
  NOK: {
    code: 'NOK',
    symbol: 'kr',
    name: 'Coroa Norueguesa',
    countryCode: 'NO',
    countryName: 'Noruega',
    decimals: 2,
  },
  MXN: {
    code: 'MXN',
    symbol: 'MX$',
    name: 'Peso Mexicano',
    countryCode: 'MX',
    countryName: 'México',
    decimals: 2,
  },
  ARS: {
    code: 'ARS',
    symbol: 'ARS$',
    name: 'Peso Argentino',
    countryCode: 'AR',
    countryName: 'Argentina',
    decimals: 0,
  },
  UYU: {
    code: 'UYU',
    symbol: '$U',
    name: 'Peso Uruguaio',
    countryCode: 'UY',
    countryName: 'Uruguai',
    decimals: 2,
  },
  CLP: {
    code: 'CLP',
    symbol: 'CLP$',
    name: 'Peso Chileno',
    countryCode: 'CL',
    countryName: 'Chile',
    decimals: 0,
  },
  COP: {
    code: 'COP',
    symbol: 'COP$',
    name: 'Peso Colombiano',
    countryCode: 'CO',
    countryName: 'Colômbia',
    decimals: 0,
  },
};

export const RESIDENCE_COUNTRIES = [
  { code: 'BR', nome: 'Brasil', moeda: 'BRL' },
  { code: 'PT', nome: 'Portugal', moeda: 'EUR' },
  { code: 'ES', nome: 'Espanha', moeda: 'EUR' },
  { code: 'IT', nome: 'Itália', moeda: 'EUR' },
  { code: 'DE', nome: 'Alemanha', moeda: 'EUR' },
  { code: 'FR', nome: 'França', moeda: 'EUR' },
  { code: 'IE', nome: 'Irlanda', moeda: 'EUR' },
  { code: 'NL', nome: 'Países Baixos', moeda: 'EUR' },
  { code: 'US', nome: 'Estados Unidos', moeda: 'USD' },
  { code: 'GB', nome: 'Reino Unido', moeda: 'GBP' },
  { code: 'CA', nome: 'Canadá', moeda: 'CAD' },
  { code: 'AU', nome: 'Austrália', moeda: 'AUD' },
  { code: 'CH', nome: 'Suíça', moeda: 'CHF' },
  { code: 'JP', nome: 'Japão', moeda: 'JPY' },
  { code: 'KR', nome: 'Coreia do Sul', moeda: 'KRW' },
  { code: 'AE', nome: 'Emirados Árabes', moeda: 'AED' },
  { code: 'AR', nome: 'Argentina', moeda: 'ARS' },
  { code: 'UY', nome: 'Uruguai', moeda: 'UYU' },
  { code: 'CL', nome: 'Chile', moeda: 'CLP' },
  { code: 'CO', nome: 'Colômbia', moeda: 'COP' },
  { code: 'MX', nome: 'México', moeda: 'MXN' },
  { code: 'SE', nome: 'Suécia', moeda: 'SEK' },
  { code: 'NO', nome: 'Noruega', moeda: 'NOK' },
];

// Taxas de referência em relação a 1 USD (fallback caso a API esteja offline)
const FALLBACK_PER_USD: Record<string, number> = {
  USD: 1,
  BRL: 5.73,
  EUR: 0.94,
  GBP: 0.79,
  CAD: 1.4,
  AUD: 1.54,
  CHF: 0.88,
  JPY: 154.5,
  KRW: 1398,
  AED: 3.67,
  SEK: 10.95,
  NOK: 11.05,
  MXN: 20.35,
  ARS: 1005,
  UYU: 42.5,
  CLP: 975,
  COP: 4410,
};

export interface ExchangeResult {
  from: string;
  to: string;
  rate: number;
  date: string;
  source: 'ao vivo' | 'referência';
}

const cache = new Map<string, ExchangeResult>();

export async function getRate(
  from: string,
  to: string
): Promise<ExchangeResult> {
  const base = from.toUpperCase();
  const target = to.toUpperCase();

  if (base === target) {
    return {
      from: base,
      to: target,
      rate: 1,
      date: new Date().toISOString().slice(0, 10),
      source: 'ao vivo',
    };
  }

  const key = `${base}_${target}`;
  if (cache.has(key)) return cache.get(key)!;

  try {
    const res = await fetch(`https://open.er-api.com/v6/latest/${base}`);
    if (!res.ok) throw new Error('Falha na API de câmbio');
    const data = await res.json();
    const rate = data?.rates?.[target];
    if (typeof rate === 'number' && rate > 0) {
      const result: ExchangeResult = {
        from: base,
        to: target,
        rate,
        date: new Date().toISOString().slice(0, 10),
        source: 'ao vivo',
      };
      cache.set(key, result);
      return result;
    }
  } catch {
    // Usa fallback calculado via USD
  }

  const usdFrom = FALLBACK_PER_USD[base] ?? 1;
  const usdTo = FALLBACK_PER_USD[target] ?? 1;
  const fallbackRate = usdTo / usdFrom;

  return {
    from: base,
    to: target,
    rate: fallbackRate,
    date: new Date().toISOString().slice(0, 10),
    source: 'referência',
  };
}

export function currencyForCountry(countryCode: string): string {
  const found = RESIDENCE_COUNTRIES.find(
    (c) => c.code === countryCode.toUpperCase()
  );
  return found?.moeda ?? 'USD';
}

export function formatMoney(
  value: number,
  currencyCode: string,
  maxDecimals?: number
): string {
  const code = currencyCode.toUpperCase();
  const meta = CURRENCIES[code];
  const decimals = maxDecimals ?? meta?.decimals ?? 2;

  try {
    return value.toLocaleString('pt-BR', {
      style: 'currency',
      currency: code,
      minimumFractionDigits: decimals === 0 ? 0 : Math.min(2, decimals),
      maximumFractionDigits: decimals,
    });
  } catch {
    return `${meta?.symbol ?? code} ${value.toLocaleString('pt-BR', {
      maximumFractionDigits: decimals,
    })}`;
  }
}

export function formatRate(rate: number): string {
  if (rate >= 100)
    return rate.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  if (rate >= 1)
    return rate.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 4,
    });
  return rate.toLocaleString('pt-BR', {
    minimumFractionDigits: 4,
    maximumFractionDigits: 6,
  });
}
