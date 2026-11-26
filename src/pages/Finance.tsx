import { useEffect, useMemo, useState } from 'react';
import { Icon } from '../components/WayIcons';
import { Flag } from '../components/ui';
import { DESTINATIONS, getDestination } from '../data/destinations';
import type { ObjetivoViagem, Profile } from '../hooks/state';
import { simScale } from '../lib/planner';
import {
  CURRENCIES,
  RESIDENCE_COUNTRIES,
  currencyForCountry,
  formatMoney,
  formatRate,
  getRate,
  type ExchangeResult,
} from '../services/exchange';

const SUGGESTED_RESERVES: Record<string, Record<ObjetivoViagem, { valor: number; motivo: string }>> = {
  PT: {
    turismo: { valor: 2200, motivo: 'Passagem, hospedagem e gastos diários para 15 dias em Portugal' },
    temporario: { valor: 6500, motivo: 'Passagem, seguro e ~3 meses de custo de vida + acomodação' },
    morar: { valor: 11500, motivo: 'Passagem, caução de aluguel (2-3 meses) e reserva de 4 meses' },
  },
  ES: {
    turismo: { valor: 2400, motivo: 'Passagem, hospedagem e alimentação para 15 dias na Espanha' },
    temporario: { valor: 7000, motivo: 'Passagem, seguro e ~3 meses de despesas em Madrid/Barcelona' },
    morar: { valor: 12000, motivo: 'Passagem, fiança de aluguel, empadronamiento e reserva de 4 meses' },
  },
  DE: {
    turismo: { valor: 2600, motivo: 'Passagem, hospedagem e transporte para 15 dias na Alemanha' },
    temporario: { valor: 7800, motivo: 'Passagem, seguro-saúde obrigatório e ~3 meses de despesas' },
    morar: { valor: 13500, motivo: 'Kaution (até 3 aluguéis), passagem e reserva inicial de 4 meses' },
  },
  IE: {
    turismo: { valor: 2700, motivo: 'Passagem, hospedagem e gastos diários para 15 dias na Irlanda' },
    temporario: { valor: 8500, motivo: 'Curso/intercâmbio, comprovação mínima exigida e acomodação inicial' },
    morar: { valor: 14000, motivo: 'Aluguel inicial em Dublin (alta demanda), passagem e reserva de 4 meses' },
  },
  IT: {
    turismo: { valor: 2300, motivo: 'Passagem, hospedagem e deslocamentos para 15 dias na Itália' },
    temporario: { valor: 6800, motivo: 'Passagem, seguro e ~3 meses de custo de vida local' },
    morar: { valor: 11500, motivo: 'Passagem, caução de aluguel e reserva para instalação inicial' },
  },
};

function getSuggestedPlan(destCode: string, currency: string, objetivo: ObjetivoViagem = 'morar') {
  const custom = SUGGESTED_RESERVES[destCode]?.[objetivo];
  if (custom) return custom;

  const baseByObj: Record<ObjetivoViagem, { eur: number; motivo: string }> = {
    turismo: { eur: 2500, motivo: 'Estimativa média para viagem de turismo (passagem + estadia + gastos)' },
    temporario: { eur: 7500, motivo: 'Estimativa média para estadia temporária de 3 meses + seguro' },
    morar: { eur: 12500, motivo: 'Estimativa média para mudança (passagem + caução + 4 meses de reserva)' },
  };

  const multipliers: Record<string, number> = {
    EUR: 1, USD: 1.1, GBP: 0.88, CHF: 0.96, CAD: 1.5, AUD: 1.65,
    JPY: 165, KRW: 1480, CLP: 1020, COP: 4400, ARS: 1150, MXN: 21,
    UYU: 44, AED: 4, SEK: 11.4, NOK: 11.7, BRL: 6.2,
  };

  const mult = multipliers[currency] ?? 1.1;
  const raw = baseByObj[objetivo].eur * mult;
  const rounded = raw >= 10000 ? Math.round(raw / 500) * 500 : Math.round(raw / 100) * 100;

  return { valor: rounded, motivo: baseByObj[objetivo].motivo };
}

const OBJETIVO_LABEL: Record<ObjetivoViagem, string> = {
  turismo: 'Turismo / Viagem curta',
  temporario: 'Ficar um período / Intercâmbio',
  morar: 'Morar definitivamente',
};

export function Finance({
  profile,
  update,
}: {
  profile: Profile;
  update: (p: Partial<Profile>) => void;
}) {
  const [paisResidencia, setPaisResidencia] = useState<string>(() =>
    RESIDENCE_COUNTRIES.some((c) => c.code === profile.nacionalidade) ? profile.nacionalidade : 'BR'
  );

  const dest = getDestination(profile.destino) ?? DESTINATIONS[0];
  const allSortedDest = useMemo(
    () => [...DESTINATIONS].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')),
    []
  );

  const [moedaOrigem, setMoedaOrigem] = useState<string>(() => currencyForCountry(paisResidencia));
  const [moedaDestino, setMoedaDestino] = useState<string>(() => dest.moeda);

  useEffect(() => {
    setMoedaOrigem(currencyForCountry(paisResidencia));
  }, [paisResidencia]);

  useEffect(() => {
    setMoedaDestino(dest.moeda);
  }, [dest.code, dest.moeda]);

  const [rateDestToOrig, setRateDestToOrig] = useState<ExchangeResult | null>(null);
  const [rateBrlUsd, setRateBrlUsd] = useState<ExchangeResult | null>(null);
  const [customRate, setCustomRate] = useState<string>('');
  const [rateMode, setRateMode] = useState<'auto' | 'manual'>('auto');

  useEffect(() => {
    let active = true;
    setCustomRate('');
    setRateMode('auto');
    getRate(moedaDestino, moedaOrigem).then((r) => {
      if (active) setRateDestToOrig(r);
    });
    return () => {
      active = false;
    };
  }, [moedaDestino, moedaOrigem]);

  useEffect(() => {
    let active = true;
    getRate('USD', 'BRL').then((r) => {
      if (active) setRateBrlUsd(r);
    });
    return () => {
      active = false;
    };
  }, []);

  const effectiveRate =
    rateMode === 'manual' && customRate && Number(customRate) > 0
      ? Number(customRate)
      : rateDestToOrig?.rate ?? 1;
  const inverseRate = effectiveRate > 0 ? 1 / effectiveRate : 0;

  const [valorConversor, setValorConversor] = useState<number>(1000);
  const [inverterConversor, setInverterConversor] = useState<boolean>(false);

  const convFrom = inverterConversor ? moedaDestino : moedaOrigem;
  const convTo = inverterConversor ? moedaOrigem : moedaDestino;
  const convTax = inverterConversor ? effectiveRate : inverseRate;
  const convResultado = valorConversor * convTax;

  const scale = simScale(moedaDestino);

  const meta = (profile.sim.meta ?? 12000) * scale;
  const inicial = (profile.sim.inicial ?? 500) * scale;
  const mensal = (profile.sim.aporte ?? 650) * scale;

  const [metaInput, setMetaInput] = useState<string>(String(meta));
  const [inicialInput, setInicialInput] = useState<string>(String(inicial));
  const [mensalInput, setMensalInput] = useState<string>(String(mensal));

  useEffect(() => { setMetaInput(String(meta)); }, [meta]);
  useEffect(() => { setInicialInput(String(inicial)); }, [inicial]);
  useEffect(() => { setMensalInput(String(mensal)); }, [mensal]);

  const setSimScaled = (field: 'meta' | 'inicial' | 'mensal', scaledValue: number) => {
    const cleanValue = Math.max(0, Number.isFinite(scaledValue) ? scaledValue : 0);
    // "mensal" na tela = campo "aporte" no perfil (é o que a Visão Geral e o planner leem)
    const key = field === 'mensal' ? 'aporte' : field;
    update({ sim: { ...profile.sim, [key]: cleanValue / scale } });
  };

  const handleTypedChange = (field: 'meta' | 'inicial' | 'mensal', raw: string) => {
    if (field === 'meta') setMetaInput(raw);
    if (field === 'inicial') setInicialInput(raw);
    if (field === 'mensal') setMensalInput(raw);
    const parsed = Number(raw.replace(',', '.'));
    if (raw.trim() !== '' && !Number.isNaN(parsed) && parsed >= 0) {
      setSimScaled(field, parsed);
    }
  };

  const handleBlur = (field: 'meta' | 'inicial' | 'mensal', currentVal: number) => {
    if (field === 'meta') setMetaInput(String(currentVal));
    if (field === 'inicial') setInicialInput(String(currentVal));
    if (field === 'mensal') setMensalInput(String(currentVal));
  };

  const objetivoAtual: ObjetivoViagem = profile.objetivo ?? 'morar';
  const sugestaoDestino = useMemo(
    () => getSuggestedPlan(dest.code, moedaDestino, objetivoAtual),
    [dest.code, moedaDestino, objetivoAtual]
  );

  const aplicarMetaSugerida = () => {
    setSimScaled('meta', sugestaoDestino.valor);
    setMetaInput(String(sugestaoDestino.valor));
  };

  const restante = Math.max(0, meta - inicial);
  const mesesRestantes = restante === 0 ? 0 : mensal > 0 ? Math.ceil(restante / mensal) : null;
  const total18Meses = inicial + mensal * 18;
  const pctAlcancado = meta > 0 ? Math.min(100, Math.round((inicial / meta) * 100)) : 0;
  const destSymbol = CURRENCIES[moedaDestino]?.symbol ?? moedaDestino;

  const chartPoints = useMemo(() => {
    const horizon = mesesRestantes && mesesRestantes > 0 ? Math.min(24, Math.max(6, mesesRestantes)) : 12;
    const step = Math.max(1, Math.ceil(horizon / 6));
    const maxVal = Math.max(meta, inicial + mensal * step * 6, 1);

    return Array.from({ length: 7 }, (_, i) => {
      const m = i * step;
      const val = inicial + mensal * m;
      return {
        label: m === 0 ? 'Hoje' : `+${m}m`,
        val,
        y: 185 - Math.min(1, val / maxVal) * 150,
      };
    });
  }, [inicial, mensal, meta, mesesRestantes]);

  const svgPath = chartPoints
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${i * 100} ${pt.y.toFixed(1)}`)
    .join(' ');

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-brand/25 bg-brand/10 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand">
              <Icon name="wallet" className="h-4 w-4" />
              <span>Sugestão para {dest.nome} · {OBJETIVO_LABEL[objetivoAtual]}</span>
            </div>
            <h2 className="mt-2 font-heading text-lg font-bold text-ink">
              Uma reserva de{' '}
              <span className="font-mono text-brand">{formatMoney(sugestaoDestino.valor, moedaDestino)}</span>{' '}
              <span className="font-mono text-sm font-normal text-muted">
                (≈ {formatMoney(sugestaoDestino.valor * effectiveRate, moedaOrigem)})
              </span>{' '}
              para começar com tranquilidade.
            </h2>
            <p className="mt-1 text-sm text-muted">{sugestaoDestino.motivo}. Estimativa inicial de planejamento.</p>
          </div>

          <button
            type="button"
            onClick={aplicarMetaSugerida}
            className="tap inline-flex items-center gap-2 rounded-lg bg-brand px-4 text-xs font-semibold text-white transition hover:brightness-95"
          >
            {Math.round(meta) === Math.round(sugestaoDestino.valor) ? (
              <>
                <Icon name="check" className="h-4 w-4" /> Sugestão aplicada
              </>
            ) : (
              <>Usar {formatMoney(sugestaoDestino.valor, moedaDestino)} como meta</>
            )}
          </button>
        </div>

        <div className="mt-5 grid gap-3 border-t border-brand/15 pt-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-xs font-medium text-muted">
            <span className="flex items-center gap-1.5">
              <Flag code={paisResidencia} size="sm" /> País onde você reside hoje
            </span>
            <select
              className="tap rounded-lg border border-line bg-surface px-3 text-sm font-medium text-ink focus:outline-none focus:ring-2 focus:ring-brand"
              value={paisResidencia}
              onChange={(e) => setPaisResidencia(e.target.value)}
            >
              {RESIDENCE_COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.nome} ({c.moeda})
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-medium text-muted">
            <span className="flex items-center gap-1.5">
              <Flag code={dest.code} size="sm" /> País de destino (viagem/mudança)
            </span>
            <select
              className="tap rounded-lg border border-line bg-surface px-3 text-sm font-medium text-ink focus:outline-none focus:ring-2 focus:ring-brand"
              value={dest.code}
              onChange={(e) => update({ destino: e.target.value })}
            >
              {allSortedDest.map((d) => (
                <option key={d.code} value={d.code}>
                  {d.nome} ({d.moeda})
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-line bg-surface p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-muted">Já guardado</p>
            <span className="rounded-md bg-ok/15 px-2 py-0.5 font-mono text-xs font-semibold text-ok">
              {pctAlcancado}%
            </span>
          </div>
          <p className="mt-3 font-mono text-2xl font-semibold tracking-tight text-ink">
            {formatMoney(inicial, moedaDestino, 0)}
          </p>
          <p className="mt-1 font-mono text-xs text-muted">
            ≈ {formatMoney(inicial * effectiveRate, moedaOrigem, 0)}
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-brand/10">
            <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${pctAlcancado}%` }} />
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5">
          <p className="text-xs font-medium text-muted">Meta de planejamento</p>
          <p className="mt-3 font-mono text-2xl font-semibold tracking-tight text-ink">
            {formatMoney(meta, moedaDestino, 0)}
          </p>
          <p className="mt-1 font-mono text-xs text-muted">
            ≈ {formatMoney(meta * effectiveRate, moedaOrigem, 0)}
          </p>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5">
          <p className="text-xs font-medium text-muted">Falta conquistar</p>
          <p className="mt-3 font-mono text-2xl font-semibold tracking-tight text-ink">
            {formatMoney(restante, moedaDestino, 0)}
          </p>
          <p className="mt-1 font-mono text-xs text-muted">
            Aporte: {formatMoney(mensal, moedaDestino, 0)} / mês
          </p>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5">
          <p className="text-xs font-medium text-muted">Prazo até a meta</p>
          <p className="mt-3 font-mono text-2xl font-semibold tracking-tight text-brand">
            {restante === 0
              ? 'Concluída!'
              : mesesRestantes !== null
              ? `${mesesRestantes} ${mesesRestantes === 1 ? 'mês' : 'meses'}`
              : 'Defina aporte'}
          </p>
          <p className="mt-1 font-mono text-xs text-muted">
            Em 18m: {formatMoney(total18Meses, moedaDestino, 0)}
          </p>
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-line bg-surface p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-semibold text-ink">Seu planejamento financeiro</h2>
            <span className="rounded-md bg-bg px-2.5 py-1 font-mono text-xs font-semibold text-muted">
              {moedaDestino}
            </span>
          </div>
          <p className="text-xs text-muted">
            Digite os valores na moeda do destino ({CURRENCIES[moedaDestino]?.name ?? moedaDestino}). As conversões e prazos atualizam na hora.
          </p>

          <div className="space-y-4 pt-1">
            <div>
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="input-meta" className="font-medium text-ink">
                  Meta total necessária
                </label>
                <span className="font-mono text-xs text-muted">
                  ≈ {formatMoney(meta * effectiveRate, moedaOrigem)}
                </span>
              </div>
              <div className="mt-1.5 flex items-center gap-2.5">
                <span className="flex min-h-12 items-center rounded-lg border border-line bg-bg px-3 font-mono text-sm font-semibold text-brand">
                  {destSymbol}
                </span>
                <input
                  id="input-meta"
                  type="number"
                  min={0}
                  step="any"
                  value={metaInput}
                  onChange={(e) => handleTypedChange('meta', e.target.value)}
                  onBlur={() => handleBlur('meta', meta)}
                  placeholder="Ex: 12000"
                  className="tap w-full rounded-lg border border-line bg-bg px-3 font-mono text-base font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-brand"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="input-inicial" className="font-medium text-ink">
                  Reserva atual (já guardado)
                </label>
                <span className="font-mono text-xs text-muted">
                  ≈ {formatMoney(inicial * effectiveRate, moedaOrigem)}
                </span>
              </div>
              <div className="mt-1.5 flex items-center gap-2.5">
                <span className="flex min-h-12 items-center rounded-lg border border-line bg-bg px-3 font-mono text-sm font-semibold text-brand">
                  {destSymbol}
                </span>
                <input
                  id="input-inicial"
                  type="number"
                  min={0}
                  step="any"
                  value={inicialInput}
                  onChange={(e) => handleTypedChange('inicial', e.target.value)}
                  onBlur={() => handleBlur('inicial', inicial)}
                  placeholder="Ex: 500"
                  className="tap w-full rounded-lg border border-line bg-bg px-3 font-mono text-base font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-brand"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="input-mensal" className="font-medium text-ink">
                  Quanto quero guardar por mês
                </label>
                <span className="font-mono text-xs text-muted">
                  ≈ {formatMoney(mensal * effectiveRate, moedaOrigem)} / mês
                </span>
              </div>
              <div className="mt-1.5 flex items-center gap-2.5">
                <span className="flex min-h-12 items-center rounded-lg border border-line bg-bg px-3 font-mono text-sm font-semibold text-brand">
                  {destSymbol}
                </span>
                <input
                  id="input-mensal"
                  type="number"
                  min={0}
                  step="any"
                  value={mensalInput}
                  onChange={(e) => handleTypedChange('mensal', e.target.value)}
                  onBlur={() => handleBlur('mensal', mensal)}
                  placeholder="Ex: 650"
                  className="tap w-full rounded-lg border border-line bg-bg px-3 font-mono text-base font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-brand"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-line bg-surface p-6">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-semibold text-ink">Conversor rápido e câmbio</h2>
              <Icon name="globe" className="text-brand" />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-pressed={rateMode === 'auto'}
                onClick={() => {
                  setRateMode('auto');
                  setCustomRate('');
                }}
                className={`tap rounded-lg px-3.5 text-xs font-semibold transition ${
                  rateMode === 'auto'
                    ? 'bg-brand/15 text-brand'
                    : 'border border-line text-muted hover:text-ink'
                }`}
              >
                Cotação ({rateDestToOrig?.source ?? 'ao vivo'})
              </button>
              <button
                type="button"
                aria-pressed={rateMode === 'manual'}
                onClick={() => setRateMode('manual')}
                className={`tap rounded-lg px-3.5 text-xs font-semibold transition ${
                  rateMode === 'manual'
                    ? 'bg-brand/15 text-brand'
                    : 'border border-line text-muted hover:text-ink'
                }`}
              >
                Taxa manual
              </button>
              <span className="ml-auto font-mono text-xs text-muted">
                1 {moedaDestino} = <strong className="text-ink">{formatRate(effectiveRate)} {moedaOrigem}</strong>
              </span>
            </div>

            {rateMode === 'manual' && (
              <label className="mt-3 block text-xs font-medium text-muted">
                Definir 1 {moedaDestino} em {moedaOrigem}
                <input
                  type="number"
                  step="0.0001"
                  placeholder={formatRate(rateDestToOrig?.rate ?? 1)}
                  value={customRate}
                  onChange={(e) => setCustomRate(e.target.value)}
                  className="tap mt-1.5 w-full rounded-lg border border-line bg-bg px-3 font-mono text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand"
                />
              </label>
            )}

            <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
              <label className="block text-xs font-medium text-muted">
                Valor a converter ({convFrom})
                <input
                  type="number"
                  min={0}
                  value={valorConversor}
                  onChange={(e) => setValorConversor(Math.max(0, Number(e.target.value)))}
                  className="tap mt-1.5 w-full rounded-lg border border-line bg-bg px-3 font-mono text-base font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-brand"
                />
              </label>

              <div className="flex items-end gap-2">
                <select
                  aria-label="Moeda origem"
                  className="tap rounded-lg border border-line bg-bg px-2.5 font-mono text-xs font-semibold text-ink"
                  value={moedaOrigem}
                  onChange={(e) => setMoedaOrigem(e.target.value)}
                >
                  {Object.values(CURRENCIES).map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  title="Inverter direção da conversão"
                  onClick={() => setInverterConversor(!inverterConversor)}
                  className="tap rounded-lg border border-line bg-bg px-3 text-xs font-bold text-brand hover:border-brand"
                >
                  ⇄
                </button>

                <select
                  aria-label="Moeda destino"
                  className="tap rounded-lg border border-line bg-bg px-2.5 font-mono text-xs font-semibold text-ink"
                  value={moedaDestino}
                  onChange={(e) => setMoedaDestino(e.target.value)}
                >
                  {Object.values(CURRENCIES).map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-line bg-bg p-4">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>Você recebe aproximadamente</span>
                <span className="font-mono">
                  1 {convFrom} = {formatRate(convTax)} {convTo}
                </span>
              </div>
              <p className="mt-1.5 font-mono text-2xl font-bold text-brand">
                {formatMoney(convResultado, convTo)}
              </p>
            </div>
          </div>

          <p className="mt-4 border-t border-line pt-3 font-mono text-[11px] text-muted">
            Ref. USD/BRL: 1 USD = {rateBrlUsd ? formatMoney(rateBrlUsd.rate, 'BRL', 2) : 'R$ 5,73'}
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-line bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-heading text-lg font-semibold text-ink">Cada mês, mais perto</h2>
            <p className="mt-0.5 text-xs text-muted">
              Projeção acumulada em {moedaDestino} com aportes de {formatMoney(mensal, moedaDestino)}/mês.
            </p>
          </div>
          <span className="rounded-full bg-brand/10 px-3 py-1 font-mono text-xs font-semibold text-brand">
            Meta: {formatMoney(meta, moedaDestino, 0)}
          </span>
        </div>

        <div className="mt-5">
          <svg viewBox="0 0 600 210" className="h-60 w-full overflow-visible" role="img" aria-label="Gráfico de evolução da reserva">
            {[35, 75, 115, 155, 185].map((y) => (
              <line
                key={y}
                x1="0"
                x2="600"
                y1={y}
                y2={y}
                stroke="currentColor"
                strokeOpacity="0.12"
                strokeDasharray="4 4"
              />
            ))}
            <path d={`${svgPath} L 600 195 L 0 195 Z`} fill="currentColor" className="text-brand/10" />
            <path d={svgPath} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="text-brand" />
            {chartPoints.map((pt, idx) => (
              <g key={idx}>
                <circle cx={idx * 100} cy={pt.y} r="4.5" fill="currentColor" className="text-brand" />
                <text
                  x={idx * 100}
                  y={Math.max(14, pt.y - 10)}
                  textAnchor={idx === 0 ? 'start' : idx === chartPoints.length - 1 ? 'end' : 'middle'}
                  className="fill-muted font-mono text-[10px]"
                >
                  {formatMoney(pt.val, moedaDestino, 0)}
                </text>
              </g>
            ))}
          </svg>

          <div className="mt-2 flex justify-between border-t border-line pt-2.5 font-mono text-xs text-muted">
            {chartPoints.map((pt) => (
              <span key={pt.label}>{pt.label}</span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export const Finances = Finance;