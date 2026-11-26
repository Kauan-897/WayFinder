import { useState } from 'react';
import type { DocItem } from '../lib/planner';
import { buildIcs, docEvent, formatBR, googleCalendarUrl, notionText, REMIND_DAYS_BEFORE, type CalendarEvent } from '../lib/reminders';

/** Baixa um arquivo .ics gerado no próprio navegador (nada é enviado a servidor). */
export function downloadIcs(events: CalendarEvent[], filename: string) {
  const blob = new Blob([buildIcs(events)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

const item =
  'tap flex w-full items-center gap-2 rounded-lg px-3 text-left text-sm text-ink hover:bg-line/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand';

/** Botão "Lembrete" de um documento: Google Agenda, .ics (Apple/Outlook) ou Notion. */
export function ReminderMenu({ doc }: { doc: DocItem }) {
  const [msg, setMsg] = useState('');
  const ev = docEvent(doc);
  if (!ev) return null;

  return (
    <details className="relative">
      <summary
        className="tap flex cursor-pointer list-none items-center gap-1.5 rounded-lg border border-line px-2.5 text-xs font-semibold text-brand hover:border-brand [&::-webkit-details-marker]:hidden"
        aria-label={`Criar lembrete para ${doc.nome}`}
      >
        <span aria-hidden="true">📅</span> Lembrete
      </summary>
      <div className="absolute right-0 z-20 mt-1 w-64 rounded-xl border border-line bg-surface p-2 shadow-xl">
        <p className="px-3 pb-2 pt-1 text-[11px] text-muted">
          Lembrete em {formatBR(ev.date)} ({REMIND_DAYS_BEFORE} dias antes de vencer)
        </p>
        <a className={item} href={googleCalendarUrl(ev)} target="_blank" rel="noopener noreferrer">
          Google Agenda ↗
        </a>
        <button type="button" className={item} onClick={() => downloadIcs([ev], `lembrete-${doc.id}.ics`)}>
          Apple / Outlook (.ics)
        </button>
        <button
          type="button"
          className={item}
          onClick={async () =>
            setMsg((await copy(notionText([ev]))) ? 'Copiado! Cole no Notion e digite @ para escolher a data do lembrete.' : 'Não foi possível copiar.')
          }
        >
          Copiar para o Notion
        </button>
        {msg && (
          <p role="status" className="px-3 pb-1 pt-2 text-[11px] text-ok">
            {msg}
          </p>
        )}
      </div>
    </details>
  );
}
