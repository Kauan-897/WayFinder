import { HOUSING_TIPS, housingFor, type StayKind } from '../data/housing';
import type { Destination } from '../data/destinations';
import type { ObjetivoViagem } from '../hooks/state';
import { Icon } from './WayIcons';

const KIND_LABEL: Record<StayKind, string> = {
  curta: 'Estadia curta',
  media: '1 a 12 meses',
  longa: 'Aluguel tradicional',
};

/** Card "Onde ficar": sites de hospedagem e aluguel do destino + dicas contra golpes. */
export function HousingCard({
  dest,
  objetivo,
  daysLeft,
}: {
  dest: Destination;
  objetivo: ObjetivoViagem;
  daysLeft?: number;
}) {
  const sites = housingFor(dest.code, dest.nome, objetivo);
  const urgente = daysLeft != null && daysLeft > 0;

  return (
    <section className="rounded-xl border border-line bg-surface p-6" aria-labelledby={`onde-ficar-${dest.code}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          {urgente && (
            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-warn/15 px-2.5 py-1 text-xs font-semibold text-warn">
              <Icon name="plane" className="h-3.5 w-3.5" /> Faltam {daysLeft} dias: hora de garantir onde ficar
            </span>
          )}
          <h2 id={`onde-ficar-${dest.code}`} className="font-heading text-lg font-semibold text-ink">
            Onde ficar em {dest.nome}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {objetivo === 'turismo'
              ? 'Sites para reservar hospedagem durante a viagem.'
              : objetivo === 'temporario'
                ? 'Para uma estadia de alguns meses, procure aluguel mobiliado de média duração.'
                : 'Comece com uma estadia curta e procure o aluguel definitivo já no país.'}
          </p>
        </div>
      </div>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {sites.map((s) => (
          <li key={s.nome}>
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-full flex-col rounded-lg border border-line bg-bg p-4 transition hover:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <span className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink">{s.nome}</span>
                <span className="rounded-md bg-brand/10 px-2 py-0.5 text-[11px] font-semibold text-brand">{KIND_LABEL[s.tipo]}</span>
              </span>
              <span className="mt-1.5 text-xs leading-5 text-muted">{s.nota}</span>
              <span className="mt-auto pt-2 text-xs font-semibold text-brand">
                Abrir site ↗<span className="sr-only"> (abre em nova aba)</span>
              </span>
            </a>
          </li>
        ))}
      </ul>

      <details className="mt-4 rounded-lg border border-line p-4 text-sm">
        <summary className="cursor-pointer font-semibold text-ink">Como não cair em golpe de aluguel</summary>
        <ul className="mt-3 space-y-2 text-muted">
          {HOUSING_TIPS.map((t) => (
            <li key={t} className="flex gap-2">
              <span aria-hidden="true" className="text-brand">✓</span>
              {t}
            </li>
          ))}
        </ul>
      </details>
      <p className="mt-3 text-xs text-muted">O WayFinder não tem parceria com esses sites. Confira avaliações antes de reservar.</p>
    </section>
  );
}
