import { useEffect, useState } from 'react';
import { Icon } from '../components/WayIcons';
import { Flag } from '../components/ui';
import { getDestination } from '../data/destinations';
import type { ObjetivoViagem, Profile } from '../hooks/state';
import { buildDocsForPlan, docStatus, type DocCategory, type DocStatus } from '../lib/planner';
import { docEvent } from '../lib/reminders';
import { ReminderMenu, downloadIcs } from '../components/ReminderMenu';

const STATUS_CLS: Record<DocStatus, string> = {
  Válido: 'bg-ok/15 text-ok',
  Atenção: 'bg-warn/15 text-warn',
  Vencido: 'bg-danger/15 text-danger',
  Pendente: 'bg-line text-muted',
};

const CATS: DocCategory[] = ['Identificação', 'Cartório/Tradução', 'Saúde/Seguro', 'Financeiro'];

const OBJETIVO_TEXTO: Record<ObjetivoViagem, string> = {
  turismo: 'Turismo / Viagem curta',
  temporario: 'Estadia temporária / Intercâmbio',
  morar: 'Mudança definitiva',
};

export function Documents({ profile, update }: { profile: Profile; update: (p: Partial<Profile>) => void }) {
  const [q, setQ] = useState('');
  const [novoNome, setNovoNome] = useState('');
  const [novaCat, setNovaCat] = useState<DocCategory>('Identificação');

  const dest = getDestination(profile.destino);
  const objetivo: ObjetivoViagem = profile.objetivo ?? 'morar';

  useEffect(() => {
    const updatedList = buildDocsForPlan(profile.destino, objetivo, profile.docs);
    const sameIds =
      updatedList.length === profile.docs.length &&
      updatedList.every((item, idx) => item.id === profile.docs[idx]?.id);

    if (!sameIds) {
      update({ docs: updatedList });
    }
  }, [profile.destino, objetivo]);

  const departure = new Date(profile.embarque + 'T00:00:00');
  const rows = profile.docs.map((d) => ({ ...d, status: docStatus(d, departure) }));
  const count = (s: DocStatus) => rows.filter((r) => r.status === s).length;
  const totalDocs = rows.length;
  const validDocs = count('Válido');
  const pct = totalDocs > 0 ? Math.round((validDocs / totalDocs) * 100) : 0;
  const withDate = profile.docs.map((d) => docEvent(d)).filter((e): e is NonNullable<typeof e> => e !== null);

  const patch = (id: string, change: Partial<(typeof profile.docs)[number]>) =>
    update({ docs: profile.docs.map((d) => (d.id === id ? { ...d, ...change } : d)) });

  const adicionarDocumento = (e: React.FormEvent) => {
    e.preventDefault();
    const nomeLimpo = novoNome.trim();
    if (!nomeLimpo) return;
    update({
      docs: [...profile.docs, { id: `custom-${Date.now()}`, nome: nomeLimpo, categoria: novaCat, possui: false }],
    });
    setNovoNome('');
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-line bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand">
              <Icon name="file" className="h-4 w-4" />
              <span>Checklist Inteligente · {OBJETIVO_TEXTO[objetivo]}</span>
            </div>
            <h2 className="mt-2 flex items-center gap-2 font-heading text-lg font-bold text-ink">
              {dest ? (
                <>
                  <Flag code={dest.code} size="sm" /> Documentos recomendados para {dest.nome}
                </>
              ) : (
                `Documentos para ${profile.destino}`
              )}
            </h2>
            <p className="mt-1 text-xs text-muted">
              A lista se adapta automaticamente ao país escolhido e ao objetivo da sua viagem.
            </p>
          </div>
          <div className="min-w-44 text-right">
            <span className="font-mono text-2xl font-bold text-brand">{pct}%</span>
            <p className="text-xs text-muted">{validDocs} de {totalDocs} prontos</p>
          </div>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-brand/10">
          <div className="h-full rounded-full bg-brand transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-line bg-surface p-5">
          <p className="text-xs font-medium text-muted">Válidos</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-ok">{count('Válido')}</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-5">
          <p className="text-xs font-medium text-muted">Atenção</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-warn">{count('Atenção')}</p>
          <p className="mt-0.5 text-[11px] text-muted">vence em breve</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-5">
          <p className="text-xs font-medium text-muted">Vencidos</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-danger">{count('Vencido')}</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-5">
          <p className="text-xs font-medium text-muted">Pendentes</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-ink">{count('Pendente')}</p>
        </div>
      </section>

      <form
        onSubmit={adicionarDocumento}
        className="grid gap-2.5 rounded-xl border border-line bg-surface p-4 md:grid-cols-[1fr_1fr_auto_auto]"
      >
        <input
          className="tap rounded-lg border border-line bg-bg px-3.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand"
          placeholder="Filtrar documento na lista…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Buscar documento"
        />
        <input
          className="tap rounded-lg border border-line bg-bg px-3.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand"
          placeholder="Novo documento (ex: CNH Internacional)…"
          value={novoNome}
          onChange={(e) => setNovoNome(e.target.value)}
          aria-label="Nome do novo documento"
        />
        <select
          className="tap rounded-lg border border-line bg-bg px-3 text-sm font-medium text-ink focus:outline-none focus:ring-2 focus:ring-brand"
          value={novaCat}
          onChange={(e) => setNovaCat(e.target.value as DocCategory)}
          aria-label="Categoria do documento"
        >
          {CATS.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <button
          type="submit"
          className="tap rounded-lg bg-brand px-4 text-xs font-semibold text-white transition hover:brightness-95"
        >
          + Adicionar
        </button>
      </form>

      {CATS.map((cat) => {
        const list = rows.filter((r) => r.categoria === cat && r.nome.toLowerCase().includes(q.toLowerCase()));
        if (!list.length) return null;
        return (
          <section key={cat} className="rounded-xl border border-line bg-surface p-6">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-heading text-base font-semibold text-ink">{cat}</h3>
              <span className="font-mono text-xs text-muted">
                {list.filter((i) => i.status === 'Válido').length}/{list.length}
              </span>
            </div>
            <ul className="divide-y divide-line">
              {list.map((d) => (
                <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1">
                  <label className="flex min-w-56 flex-1 cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      className="h-5 w-5 rounded accent-brand"
                      checked={d.possui}
                      onChange={(e) => patch(d.id, { possui: e.target.checked })}
                    />
                    <span className="flex flex-wrap items-center gap-2 text-sm">
                      <span className={d.possui ? 'font-medium text-ink' : 'text-ink'}>{d.nome}</span>
                      {d.origemDestino && (
                        <span className="rounded-md bg-brand/10 px-2 py-0.5 text-[11px] font-semibold text-brand">
                          Exigido em {d.origemDestino}
                        </span>
                      )}
                    </span>
                  </label>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 text-xs text-muted">
                      <span>Validade</span>
                      <input
                        type="date"
                        className="tap rounded-lg border border-line bg-bg px-2.5 font-mono text-xs text-ink focus:outline-none focus:ring-2 focus:ring-brand"
                        value={d.validade ?? ''}
                        onChange={(e) => patch(d.id, { validade: e.target.value || undefined })}
                      />
                    </label>
                    <span className={`min-w-24 rounded-full px-3 py-1 text-center text-xs font-semibold ${STATUS_CLS[d.status]}`}>
                      {d.status}
                    </span>
                    <ReminderMenu doc={d} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      {withDate.length > 0 && (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface p-5">
          <div>
            <h3 className="font-heading text-base font-semibold text-ink">Prefere lembretes na sua agenda?</h3>
            <p className="mt-1 text-xs text-muted">
              Um arquivo com {withDate.length} {withDate.length === 1 ? 'lembrete' : 'lembretes'} (30 dias antes de cada vencimento). Abre no Google Agenda, Apple Calendário e Outlook.
            </p>
          </div>
          <button
            type="button"
            onClick={() => downloadIcs(withDate, 'wayfinder-lembretes.ics')}
            className="tap rounded-lg border border-brand px-4 text-sm font-semibold text-brand hover:bg-brand/10"
          >
            📅 Baixar todos (.ics)
          </button>
        </section>
      )}

      <p className="text-xs text-muted">
        O passaporte entra em "Atenção" se tiver menos de 6 meses de validade na data de embarque.
      </p>
    </div>
  );
}