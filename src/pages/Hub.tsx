import { useEffect, useState } from 'react';
import { Icon } from '../components/WayIcons';
import { HousingCard } from '../components/HousingCard';
import { HOUSING_WINDOW_DAYS } from '../data/housing';
import { Flag, VisaBadge } from '../components/ui';
import {
  DESTINATIONS,
  getDestination,
  topVisaFreeDestinations,
  visaForProfile,
} from '../data/destinations';
import type { Profile } from '../hooks/state';
import { useAsync } from '../hooks/state';
import { CHECKLISTS, docStatus, monthsToGoal, planRecommendations, simScale } from '../lib/planner';
import { currencyForCountry, formatMoney, formatRate, getRate } from '../services/exchange';

const CACHE_PREFIX = 'wayfinder_place_img_v1:';

function readCachedImage(key: string): string | null {
  try {
    return window.localStorage.getItem(CACHE_PREFIX + key);
  } catch {
    return null;
  }
}

function writeCachedImage(key: string, url: string) {
  try {
    window.localStorage.setItem(CACHE_PREFIX + key, url);
  } catch {
    // Ignora limite de armazenamento do navegador
  }
}

async function fetchPlaceImage(searchTerm: string): Promise<string | null> {
  const cleanTerm = searchTerm.trim();
  if (!cleanTerm) return null;

  const queries = [cleanTerm, `${cleanTerm} landmark`, `${cleanTerm} city`];

  for (const term of queries) {
    const url =
      `https://en.wikipedia.org/w/api.php?action=query&generator=search` +
      `&gsrsearch=${encodeURIComponent(term)}` +
      `&gsrlimit=3&prop=pageimages&piprop=thumbnail&pithumbsize=1200&format=json&origin=*`;

    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const data = await res.json();
      const pages = data?.query?.pages ? Object.values(data.query.pages) : [];
      for (const page of pages as Array<{ thumbnail?: { source?: string } }>) {
        if (page?.thumbnail?.source) {
          return page.thumbnail.source;
        }
      }
    } catch {
      // Tenta próxima variação de busca
    }
  }

  return null;
}

/**
 * Componente reutilizável para países e cidades.
 * Basta passar `placeName` (ex: "Itália", "Tóquio", "Porto") e `badgeText`.
 */
function PlaceImage({
  placeKey,
  placeName,
  className,
}: {
  placeKey: string;
  placeName: string;
  className?: string;
}) {
  const cacheKey = `${placeKey.toLowerCase()}::${placeName.toLowerCase()}`;
  const [src, setSrc] = useState<string | null>(() => readCachedImage(cacheKey));
  const [loading, setLoading] = useState<boolean>(() => !readCachedImage(cacheKey));
  const [broken, setBroken] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    setBroken(false);

    const cached = readCachedImage(cacheKey);
    if (cached) {
      setSrc(cached);
      setLoading(false);
      return;
    }

    setLoading(true);
    fetchPlaceImage(placeName).then((foundUrl) => {
      if (!active) return;
      if (foundUrl) {
        writeCachedImage(cacheKey, foundUrl);
        setSrc(foundUrl);
      } else {
        setSrc(null);
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [cacheKey, placeName]);

  if (loading) {
    return <div className={`animate-pulse bg-slate-800 ${className ?? ''}`} />;
  }

  if (!src || broken) {
    return (
      <div
        className={`flex flex-col items-end justify-end bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 p-6 ${className ?? ''}`}
      >
        <span className="font-heading text-3xl font-bold tracking-tight text-white/15 sm:text-5xl">
          {placeName.toUpperCase()}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={placeName}
      referrerPolicy="no-referrer"
      onError={() => setBroken(true)}
      className={className}
    />
  );
}

export function Hub({
  profile,
  update,
  go,
}: {
  profile: Profile;
  update: (p: Partial<Profile>) => void;
  go: (t: string) => void;
}) {
  const [showAllTop, setShowAllTop] = useState(false);

  const dest = getDestination(profile.destino) ?? DESTINATIONS[0];
  const visa = visaForProfile(profile, dest);
  const top10 = topVisaFreeDestinations(profile);
  const allSorted = [...DESTINATIONS].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));

  // Se futuramente você adicionar uma cidade no perfil (ex: profile.cidade), ele prioriza o nome da cidade
  const activePlaceLabel =
    (profile as Profile & { cidade?: string }).cidade?.trim() || dest.monumento || dest.nome;
  const activePlaceQuery =
    (profile as Profile & { cidade?: string }).cidade?.trim() ||
    `${dest.monumento || ''} ${dest.nome}`.trim();

  const homeCurrency = currencyForCountry(profile.nacionalidade || 'BR');
  const destCurrency = dest.moeda;
  const rate = useAsync(() => getRate(destCurrency, homeCurrency), [destCurrency, homeCurrency]);

  const departure = new Date(profile.embarque + 'T12:00:00');
  const daysLeft = Math.max(0, Math.ceil((departure.getTime() - Date.now()) / 86400000));

  const statuses = profile.docs.map((d) => docStatus(d, departure));
  const docsOk = statuses.filter((s) => s === 'Válido').length;
  const alerts = profile.docs.filter((_, i) => statuses[i] === 'Vencido' || statuses[i] === 'Atenção');

  const allTasks = Object.values(CHECKLISTS).flat();
  const doneTasks = allTasks.filter((t) => profile.checklist[t]).length;
  const financeRatio = Math.min(1, profile.sim.inicial / Math.max(1, profile.sim.meta));
  const financePercent = Math.round(financeRatio * 100);
  const overallPercent = Math.round(
    ((docsOk / Math.max(1, profile.docs.length) + doneTasks / Math.max(1, allTasks.length) + financeRatio) / 3) * 100
  );

  const nextDocs = profile.docs.filter((_, i) => statuses[i] !== 'Válido').slice(0, 3);
  const passportsLabel = (profile.cidadanias?.length ? profile.cidadanias : [profile.nacionalidade]).join(', ');
  const passportDoc = profile.docs.find((d) => d.id === 'passaporte');
  const recommendations = planRecommendations({
    objetivo: profile.objetivo ?? 'morar',
    embarque: profile.embarque,
    passaporte: passportDoc && { possui: passportDoc.possui, validade: passportDoc.validade },
    idiomasFalados: [
      profile.idiomaNativo || 'Português',
      ...(profile.nivelIngles ? ['Inglês'] : []),
      ...(profile.outrosIdiomas ?? '').split(','),
    ],
    idiomaLocal: dest.idiomas?.[0],
    cidadanias: profile.cidadanias ?? [profile.nacionalidade],
    destinoNome: dest.nome,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
          <span>
            Passaportes: <strong className="text-ink">{passportsLabel}</strong>
          </span>
          <span>·</span>
          <span>
            Idiomas: <strong className="text-ink">{profile.idiomaNativo || 'Português'}</strong> / Inglês{' '}
            <strong className="text-ink">{profile.nivelIngles || 'intermediário'}</strong>
          </span>
        </div>

        <label className="flex items-center gap-2.5">
          <Flag code={dest.code} size="sm" />
          <span className="sr-only">Trocar destino</span>
          <select
            aria-label="Selecionar destino"
            className="tap max-w-60 rounded-lg border border-line bg-bg px-3 text-sm font-medium text-ink focus:outline-none focus:ring-2 focus:ring-brand"
            value={profile.destino}
            onChange={(e) => update({ destino: e.target.value })}
          >
            <optgroup label="⭐ Top 10 sem visto para o seu perfil">
              {top10.map((item, idx) => (
                <option key={`top-${item.dest.code}`} value={item.dest.code}>
                  #{idx + 1} {item.dest.nome} ({item.dest.moeda}) — {item.score}%
                </option>
              ))}
            </optgroup>
            <optgroup label={`🌍 Todos os destinos (${allSorted.length} países)`}>
              {allSorted.map((d) => (
                <option key={d.code} value={d.code}>
                  {d.nome} ({d.moeda})
                </option>
              ))}
            </optgroup>
          </select>
        </label>
      </div>

      <section className="rounded-xl border border-brand/20 bg-brand/5 p-5" aria-labelledby="proximos-passos">
        <h2 id="proximos-passos" className="text-base font-semibold text-ink">
          Seus próximos passos
        </h2>
        <ul className="mt-3 space-y-2">
          {recommendations.map((text) => (
            <li key={text} className="flex items-start gap-2 text-sm leading-6 text-muted">
              <span aria-hidden="true" className="mt-0.5 text-brand">✓</span>
              {text}
            </li>
          ))}
        </ul>
      </section>

      {daysLeft > 0 && daysLeft <= HOUSING_WINDOW_DAYS && (
        <HousingCard dest={dest} objetivo={profile.objetivo ?? 'morar'} daysLeft={daysLeft} />
      )}

      <section className="grid gap-5 xl:grid-cols-[1fr_300px]">
        <div className="relative min-h-72 overflow-hidden rounded-xl border border-line bg-slate-900">
          <PlaceImage
            placeKey={dest.code}
            placeName={activePlaceQuery}
            className="absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent" />

          <div className="relative flex h-full min-h-72 flex-col items-start justify-between p-7 text-white">
            <span className="inline-flex items-center gap-2 rounded-full bg-black/45 px-3 py-1.5 text-xs font-medium tracking-wide backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {activePlaceLabel}
            </span>

            <div className="my-4">
              <h2 className="font-heading text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
                Um novo começo
                <br />
                em {dest.nome}.
              </h2>
              <p className="mt-2.5 max-w-md text-sm text-white/90">
                Menos incertezas. Mais possibilidades com planejamento guiado para o seu perfil.
              </p>
            </div>

            <button
              type="button"
              onClick={() => go('guia')}
              className="tap inline-flex items-center gap-2.5 rounded-lg bg-white px-5 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
            >
              Meu planejamento <Icon name="arrow" className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-col rounded-xl border border-line bg-surface p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-muted">A aventura está chegando</span>
            <span className="rounded-lg bg-brand/10 p-2 text-brand">
              <Icon name="plane" />
            </span>
          </div>

          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-heading text-5xl font-bold tracking-tight text-ink">{daysLeft}</span>
            <span className="text-sm text-muted">dias para embarcar</span>
          </div>

          <label className="mt-5 text-xs font-medium text-muted" htmlFor="hub-departure">
            Sua data de embarque
          </label>
          <input
            id="hub-departure"
            type="date"
            value={profile.embarque}
            onChange={(e) => e.target.value && update({ embarque: e.target.value })}
            className="tap mt-1.5 w-full rounded-lg border border-line bg-bg px-3 font-mono text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand"
          />

          <div className="mt-auto flex items-center gap-2 pt-5 text-xs text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-ok" />
            Cada dia mais perto do seu sonho.
          </div>
        </div>
      </section>

      <section className="flex flex-wrap items-center gap-x-8 gap-y-4 rounded-xl border border-line bg-surface px-6 py-5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
          <Icon name="check" />
        </span>

        <div className="min-w-44 flex-1">
          <h3 className="font-heading text-sm font-semibold text-ink">Seu plano está ganhando forma</h3>
          <p className="mt-1 text-xs text-muted">
            {docsOk} de {profile.docs.length} documentos válidos · {doneTasks} de {allTasks.length} tarefas concluídas
          </p>
        </div>

        <div className="min-w-48 flex-1">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="text-muted">Preparação da jornada</span>
            <strong className="font-mono text-brand">{overallPercent}%</strong>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-brand/10">
            <div
              className="h-full rounded-full bg-brand transition-all duration-500"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => go('documentos')}
          className="tap inline-flex items-center gap-2 text-xs font-semibold text-brand hover:underline"
        >
          Ver documentos <Icon name="arrow" className="h-4 w-4" />
        </button>
      </section>

      {alerts.length > 0 && (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-danger/30 bg-danger/10 px-5 py-4 text-sm text-danger"
          role="alert"
        >
          <span>
            <strong>Atenção documental:</strong> {alerts.map((a) => a.nome).join(', ')} precisa(m) de verificação antes do embarque.
          </span>
          <button
            type="button"
            onClick={() => go('documentos')}
            className="tap rounded-lg bg-danger px-3 text-xs font-semibold text-white"
          >
            Regularizar agora
          </button>
        </div>
      )}

      <section className="pt-2">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-heading text-xl font-bold tracking-[-0.03em]">
                Seu passaporte, mais possibilidades
              </h2>
              <span className="rounded-full bg-ok/15 px-2.5 py-0.5 text-xs font-semibold text-ok">
                Top 10 para seu perfil
              </span>
            </div>
            <p className="mt-1 text-sm text-muted">
              Destinos recomendados com base nos seus passaportes e idiomas. Clique para simular.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAllTop(!showAllTop)}
            className="tap inline-flex items-center gap-2 text-xs font-semibold text-brand hover:underline"
          >
            {showAllTop ? 'Mostrar menos' : 'Explorar todos os 10'}
            <Icon name="arrow" className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {top10.slice(0, showAllTop ? 10 : 4).map((item, i) => {
            const isSelected = profile.destino === item.dest.code;
            return (
              <button
                key={item.dest.code}
                type="button"
                onClick={() => update({ destino: item.dest.code })}
                className={`group overflow-hidden rounded-xl border bg-surface text-left transition hover:-translate-y-1 hover:shadow-md ${
                  isSelected ? 'border-brand ring-2 ring-brand/30' : 'border-line'
                }`}
              >
                <div className="relative h-32 overflow-hidden bg-slate-800">
                  <PlaceImage
                    placeKey={item.dest.code}
                    placeName={item.dest.nome}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-md bg-white/95 px-2 py-0.5 font-mono text-xs font-semibold text-slate-800 shadow-2xs">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="absolute right-3 top-3 rounded-full bg-slate-900/80 px-2.5 py-0.5 font-mono text-xs font-semibold text-white backdrop-blur-xs">
                    {item.score}%
                  </span>
                </div>

                <div className="p-4">
                  <div className="flex items-center gap-2">
                    <Flag code={item.dest.code} size="sm" />
                    <h3 className="truncate font-heading text-sm font-bold text-ink">{item.dest.nome}</h3>
                    <Icon name="arrow" className="ml-auto h-4 w-4 text-muted transition group-hover:translate-x-0.5 group-hover:text-brand" />
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">{item.motivo}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-2">
        <div className="flex flex-col justify-between rounded-xl border border-line bg-surface p-6">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-heading text-base font-semibold">
                <Icon name="wallet" className="text-brand" />
                Seu sonho em números ({destCurrency})
              </h2>
              <button
                type="button"
                onClick={() => go('financas')}
                className="tap text-xs font-semibold text-brand hover:underline"
              >
                Abrir simulador ↗
              </button>
            </div>

            <div className="mt-4 flex items-end justify-between gap-3">
              <div>
                <p className="text-xs text-muted">Você já guardou</p>
                <p className="mt-1 font-mono text-2xl font-semibold tracking-tight text-ink">
                  {formatMoney(profile.sim.inicial * simScale(destCurrency), destCurrency, 0)}
                </p>
                {rate.data && (
                  <p className="mt-0.5 font-mono text-xs text-muted">
                    ≈ {formatMoney(profile.sim.inicial * simScale(destCurrency) * rate.data.rate, homeCurrency, 0)} (1 {destCurrency} ={' '}
                    {formatRate(rate.data.rate)} {homeCurrency})
                  </p>
                )}
              </div>

              <span className="rounded-md bg-ok/15 px-2.5 py-1 font-mono text-xs font-semibold text-ok">
                {financePercent}% da meta
              </span>
            </div>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-brand/10">
              <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${financePercent}%` }} />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-muted">
            <span>Estimativa: ≈ {monthsToGoal(profile.sim)} meses para concluir</span>
            <span className="font-mono">Meta: {formatMoney(profile.sim.meta * simScale(destCurrency), destCurrency, 0)}</span>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-line bg-surface p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-heading text-base font-semibold">
                <Icon name="globe" className="text-brand" />
                De portas abertas para você
              </h2>
              <VisaBadge status={visa.status} />
            </div>

            <div className="mt-4 flex items-center gap-2.5">
              <Flag code={profile.nacionalidade} size="sm" />
              <span className="text-sm font-semibold text-ink">
                {profile.nacionalidade} ↔ {dest.nome}
              </span>
            </div>

            <p className="mt-2.5 text-sm font-medium text-ink">{visa.resumo}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{visa.detalhe}</p>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
            <button
              type="button"
              onClick={() => go('leis')}
              className="tap inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
            >
              Ver regras e leis <Icon name="arrow" className="h-4 w-4" />
            </button>

            {visa.link && (
              <a
                href={visa.link.url}
                target="_blank"
                rel="noreferrer"
                className="tap inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-brand"
              >
                {visa.link.label} ↗
              </a>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-line bg-surface p-6">
        <h2 className="font-heading text-base font-semibold">Próximos passos recomendados</h2>
        <div className="mt-4 divide-y divide-line">
          {nextDocs.map((d) => (
            <div key={d.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div className="flex items-center gap-3 text-sm">
                <span className="h-2 w-2 rounded-full bg-brand" />
                <span>Providenciar: <strong>{d.nome}</strong></span>
              </div>
              <button
                type="button"
                onClick={() => go('documentos')}
                className="tap rounded-lg px-3 text-xs font-semibold text-brand hover:bg-brand/10"
              >
                Abrir documentos
              </button>
            </div>
          ))}
          <div className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
            <div className="flex items-center gap-3 text-sm">
              <span className="h-2 w-2 rounded-full bg-ok" />
              <span>Ler o guia prático de adaptação para <strong>{dest.nome}</strong></span>
            </div>
            <button
              type="button"
              onClick={() => go('guia')}
              className="tap rounded-lg px-3 text-xs font-semibold text-brand hover:bg-brand/10"
            >
              Ler guia
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}