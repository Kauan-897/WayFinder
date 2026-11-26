import { getDestination } from '../data/destinations';
import type { Profile } from '../hooks/state';
import { useAsync } from '../hooks/state';
import { CHECKLISTS } from '../lib/planner';
import { getCountry } from '../services/countries';
import { getEconomy } from '../services/economy';
import { getUpcomingHolidays, getWeather, getWikiSummary, weatherLabel } from '../services/misc';
import { ApiFail, Card, Loading, Metric, Source } from '../components/ui';
import { HousingCard } from '../components/HousingCard';

export function Guide({ profile, update }: { profile: Profile; update: (p: Partial<Profile>) => void }) {
  const dest = getDestination(profile.destino)!;
  const country = useAsync(() => getCountry(dest.code), [dest.code]);
  const econ = useAsync(() => getEconomy(dest.code), [dest.code]);
  const holidays = useAsync(() => getUpcomingHolidays(dest.code), [dest.code]);
  const wiki = useAsync(() => getWikiSummary(dest.wikiTitulo), [dest.wikiTitulo]);
  const ll = country.data?.capitalLatLng;
  const weather = useAsync(() => (ll ? getWeather(ll[0], ll[1]) : Promise.reject(new Error('sem coordenadas'))), [ll?.[0], ll?.[1]]);

  const toggle = (t: string) => update({ checklist: { ...profile.checklist, [t]: !profile.checklist[t] } });

  return (
    <div className="space-y-4">
      {/* Banner */}
      <section className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="flex flex-wrap items-center gap-4 bg-brand/10 p-5">
          {country.data && <img src={country.data.flagUrl} alt={`Bandeira de ${dest.nome}`} className="h-14 rounded border border-line" />}
          <div>
            <h1 className="text-2xl font-bold">{dest.nome} <span className="font-mono text-base text-muted">{dest.code}</span></h1>
            {country.data && <p className="text-sm text-muted">{country.data.officialName}</p>}
          </div>
        </div>
        <div className="p-5">
          {wiki.loading ? <Loading /> : wiki.data ? <p className="leading-relaxed">{wiki.data.extract}</p> : null}
          {wiki.data?.url && <Source><a className="underline" href={wiki.data.url} target="_blank" rel="noreferrer">Wikipédia</a></Source>}
        </div>
      </section>

      {/* Dados rápidos via APIs */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {country.loading ? <Loading /> : country.error ? <ApiFail msg={country.error} /> : country.data && (
          <>
            <Metric label="Capital" value={country.data.capital} hint={`Fuso: ${country.data.timezones[0]}`} />
            <Metric label="Idiomas" value={<span className="text-lg">{country.data.languages.join(', ')}</span>} />
            <Metric label="Moeda" value={country.data.currencies.map((c) => c.code).join(', ')} hint={country.data.currencies.map((c) => `${c.name} (${c.symbol})`).join(', ')} />
            <Metric label="Clima na capital" value={weather.data ? `${Math.round(weather.data.temperature)}°C` : '—'} hint={weather.data ? `${weatherLabel(weather.data.code)} · sensação ${Math.round(weather.data.apparent)}°C` : undefined} />
          </>
        )}
      </div>

      <Card title="Custo de vida e economia">
        {econ.loading ? <Loading /> : econ.error ? <ApiFail msg={econ.error} /> : econ.data && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Metric label="Nível de preços vs. Brasil" value={econ.data.priceVsBrazil ? `${econ.data.priceVsBrazil.toFixed(1)}×` : '—'} hint="o mesmo item custa X vezes mais, em reais" />
            <Metric label="PIB per capita" value={econ.data.gdpPerCapitaUsd ? `US$ ${Math.round(econ.data.gdpPerCapitaUsd.value).toLocaleString('pt-BR')}` : '—'} hint={econ.data.gdpPerCapitaUsd?.year} />
            <Metric label="Inflação anual" value={econ.data.inflationPct ? `${econ.data.inflationPct.value.toFixed(1)}%` : '—'} hint={econ.data.inflationPct?.year} />
            <Metric label="Desemprego" value={econ.data.unemploymentPct ? `${econ.data.unemploymentPct.value.toFixed(1)}%` : '—'} hint={econ.data.unemploymentPct?.year} />
          </div>
        )}
        <Source>Banco Mundial (indicadores PA.NUS.PPPC.RF, NY.GDP.PCAP.CD, FP.CPI.TOTL.ZG, SL.UEM.TOTL.ZS)</Source>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Details title="🏠 Moradia e caução">{dest.primeirosPassos.moradia}</Details>
        <Details title="💼 Trabalho e documentação fiscal">
          <p><strong>Documento fiscal:</strong> {dest.docFiscal}</p>
          <p className="mt-2">{dest.primeirosPassos.trabalhoFiscal}</p>
        </Details>
        <Details title="🛂 Caminhos de residência">
          <ul className="list-disc pl-5">{dest.caminhosResidencia.map((c) => <li key={c}>{c}</li>)}</ul>
        </Details>
        <Details title="📅 Próximos feriados (repartições fechadas)">
          {holidays.loading ? <Loading /> : holidays.error ? <ApiFail msg={holidays.error} /> : (
            <ul>{holidays.data?.map((h) => <li key={h.date}>{new Date(h.date + 'T00:00:00').toLocaleDateString('pt-BR')} · {h.localName}</li>)}</ul>
          )}
          <Source>Nager.Date</Source>
        </Details>
      </div>

      <HousingCard dest={dest} objetivo={profile.objetivo ?? 'morar'} />

      <Card title="Cronograma de embarque">
        <div className="grid gap-4 md:grid-cols-3">
          {Object.entries(CHECKLISTS).map(([fase, itens]) => (
            <div key={fase}>
              <h3 className="mb-2 font-semibold text-brand">{fase}</h3>
              <ul className="space-y-1">
                {itens.map((t) => (
                  <li key={t}>
                    <label className="flex min-h-12 items-start gap-3 py-1">
                      <input type="checkbox" className="mt-1 h-5 w-5" checked={!!profile.checklist[t]} onChange={() => toggle(t)} />
                      <span className={profile.checklist[t] ? 'text-muted line-through' : ''}>{t}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Links oficiais">
        <ul className="space-y-2">
          {dest.linksOficiais.map((l) => (
            <li key={l.url}><a className="font-semibold text-brand underline" href={l.url} target="_blank" rel="noreferrer">{l.label} ↗</a></li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted">Informações revisadas em {dest.revisadoEm}. Confirme sempre nos canais oficiais.</p>
      </Card>
    </div>
  );
}

function Details({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="group rounded-2xl border border-line bg-surface p-5" open>
      <summary className="tap flex cursor-pointer items-center font-semibold">{title}</summary>
      <div className="mt-2 text-sm leading-relaxed">{children}</div>
    </details>
  );
}
