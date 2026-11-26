/**
 * Lembretes de vencimento de documentos (regras puras, sem React).
 *
 * - Notificações no aparelho: quais avisos mandar, sem repetir o mesmo aviso.
 * - Agenda: link do Google Agenda, arquivo .ics (Apple, Outlook, Google) e texto para o Notion.
 */
import { docStatus, type DocItem } from './planner';

const DAY = 86_400_000;

/** Quantos dias antes do vencimento o lembrete da agenda deve tocar. */
export const REMIND_DAYS_BEFORE = 30;

export interface DocNotification {
  key: string; // identifica o aviso, para não mandar duas vezes
  title: string;
  body: string;
}

/**
 * Avisos que ainda não foram enviados. Um aviso por documento e por situação
 * ("Atenção" e depois "Vencido"); se a pessoa mudar a validade, a chave muda e o aviso volta.
 */
export function dueNotifications(docs: DocItem[], embarque: string, sent: Set<string>, now = new Date()): DocNotification[] {
  const departure = new Date(embarque + 'T00:00:00');
  const out: DocNotification[] = [];
  for (const d of docs) {
    if (!d.possui || !d.validade) continue;
    const st = docStatus(d, departure, now);
    if (st !== 'Atenção' && st !== 'Vencido') continue;
    const key = `${d.id}:${st}:${d.validade}`;
    if (sent.has(key)) continue;
    const quando = formatBR(d.validade);
    const dias = Math.ceil((Date.parse(d.validade + 'T00:00:00') - now.getTime()) / DAY);
    out.push({
      key,
      title: st === 'Vencido' ? `Documento vencido: ${d.nome}` : `${d.nome} vence em breve`,
      body:
        st === 'Vencido'
          ? `Venceu em ${quando}. Providencie a renovação antes do embarque.`
          : /passaporte/i.test(d.nome)
            ? `Vence em ${quando}. Muitos países exigem 6 meses de validade na chegada.`
            : `Vence em ${quando} (faltam ${dias} dias).`,
    });
  }
  return out;
}

/** Data do lembrete: X dias antes do vencimento, mas nunca no passado. */
export function reminderDate(validade: string, daysBefore = REMIND_DAYS_BEFORE, now = new Date()): string {
  const target = new Date(Date.parse(validade + 'T00:00:00') - daysBefore * DAY);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return toISODate(target < today ? today : target);
}

export interface CalendarEvent {
  uid: string;
  title: string;
  date: string; // AAAA-MM-DD (evento de dia inteiro)
  description: string;
}

export function docEvent(d: DocItem, now = new Date()): CalendarEvent | null {
  if (!d.validade) return null;
  return {
    uid: `wayfinder-${d.id}-${d.validade}@wayfinder`,
    title: `Renovar: ${d.nome}`,
    date: reminderDate(d.validade, REMIND_DAYS_BEFORE, now),
    description: `${d.nome} vence em ${formatBR(d.validade)}. Lembrete criado pelo WayFinder.`,
  };
}

/** Link que abre o Google Agenda já com o evento preenchido (a pessoa só confirma). */
export function googleCalendarUrl(ev: CalendarEvent): string {
  const start = ev.date.replaceAll('-', '');
  const end = toISODate(new Date(Date.parse(ev.date + 'T00:00:00') + DAY)).replaceAll('-', '');
  const p = new URLSearchParams({ action: 'TEMPLATE', text: ev.title, dates: `${start}/${end}`, details: ev.description });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

/** Arquivo .ics com um ou vários eventos; abre no Apple Calendário, Outlook e Google Agenda. */
export function buildIcs(events: CalendarEvent[], now = new Date()): string {
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//WayFinder//Lembretes//PT-BR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  for (const ev of events) {
    const start = ev.date.replaceAll('-', '');
    const end = toISODate(new Date(Date.parse(ev.date + 'T00:00:00') + DAY)).replaceAll('-', '');
    lines.push(
      'BEGIN:VEVENT',
      `UID:${ev.uid}`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${start}`,
      `DTEND;VALUE=DATE:${end}`,
      `SUMMARY:${icsText(ev.title)}`,
      `DESCRIPTION:${icsText(ev.description)}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${icsText(ev.title)}`,
      'TRIGGER:PT9H', // 9h da manhã no dia do lembrete
      'END:VALARM',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}

/** Texto para colar no Notion (lista de tarefas). */
export function notionText(events: CalendarEvent[]): string {
  return events.map((ev) => `- [ ] ${ev.title} — lembrar em ${formatBR(ev.date)}. ${ev.description}`).join('\n');
}

export function formatBR(iso: string) {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

function toISODate(d: Date) {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function icsText(s: string) {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

/**
 * Linhas do .ics: no máximo 75 bytes (acentos ocupam 2 bytes em UTF-8);
 * as linhas de continuação começam com um espaço.
 */
function fold(line: string) {
  const enc = new TextEncoder();
  const parts: string[] = [];
  let cur = '';
  let bytes = 0;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    const limit = parts.length === 0 ? 75 : 74; // a continuação já gasta 1 byte com o espaço
    if (bytes + b > limit) {
      parts.push(cur);
      cur = '';
      bytes = 0;
    }
    cur += ch;
    bytes += b;
  }
  parts.push(cur);
  return parts.join('\r\n ');
}
