import { describe, expect, it } from 'vitest';
import { housingFor } from '../data/housing';
import { buildIcs, docEvent, dueNotifications, googleCalendarUrl, notionText, reminderDate } from './reminders';

const now = new Date('2026-11-26T10:00:00');
const doc = (validade?: string, possui = true) => ({ id: 'rg', nome: 'RG / CIN', categoria: 'Identificação' as const, possui, validade });

describe('lembretes de agenda', () => {
  it('lembrete 30 dias antes do vencimento', () => expect(reminderDate('2027-03-01', 30, now)).toBe('2027-01-30'));
  it('vencimento próximo: lembrete nunca fica no passado', () => expect(reminderDate('2026-12-05', 30, now)).toBe('2026-11-26'));
  it('sem validade não gera evento', () => expect(docEvent(doc(undefined), now)).toBeNull());

  it('link do Google Agenda com evento de dia inteiro', () => {
    const url = new URL(googleCalendarUrl(docEvent(doc('2027-03-01'), now)!));
    expect(url.hostname).toBe('calendar.google.com');
    expect(url.searchParams.get('action')).toBe('TEMPLATE');
    expect(url.searchParams.get('dates')).toBe('20270130/20270131');
    expect(url.searchParams.get('text')).toBe('Renovar: RG / CIN');
  });

  it('.ics válido, com alarme e linhas de até 75 bytes', () => {
    const ics = buildIcs([docEvent({ ...doc('2027-03-01'), nome: 'Certidão de nascimento/casamento apostilada, com tradução juramentada' }, now)!], now);
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(ics).toContain('DTSTART;VALUE=DATE:20270130');
    expect(ics).toContain('BEGIN:VALARM');
    expect(ics).toContain('\\,'); // vírgula escapada
    for (const line of ics.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  });

  it('texto para o Notion vira tarefa', () => expect(notionText([docEvent(doc('2027-03-01'), now)!])).toMatch(/^- \[ \] Renovar: RG \/ CIN — lembrar em 30\/01\/2027/));
});

describe('notificações de vencimento', () => {
  const embarque = '2027-06-01';
  it('avisa documento vencendo em < 90 dias', () => {
    const n = dueNotifications([doc('2027-01-15')], embarque, new Set(), now);
    expect(n).toHaveLength(1);
    expect(n[0].title).toBe('RG / CIN vence em breve');
  });
  it('não repete aviso já enviado', () => {
    const [first] = dueNotifications([doc('2027-01-15')], embarque, new Set(), now);
    expect(dueNotifications([doc('2027-01-15')], embarque, new Set([first.key]), now)).toHaveLength(0);
  });
  it('avisa de novo quando passa de "Atenção" para "Vencido"', () => {
    const [first] = dueNotifications([doc('2027-01-15')], embarque, new Set(), now);
    const later = new Date('2027-02-01T10:00:00');
    expect(dueNotifications([doc('2027-01-15')], embarque, new Set([first.key]), later)[0].title).toMatch(/vencido/);
  });
  it('ignora documento que a pessoa ainda não tem', () => expect(dueNotifications([doc('2026-12-01', false)], embarque, new Set(), now)).toHaveLength(0));
});

describe('onde ficar', () => {
  it('turismo mostra só estadia curta (Airbnb, Booking…)', () => {
    const s = housingFor('CA', 'Canadá', 'turismo');
    expect(s.every((x) => x.tipo === 'curta')).toBe(true);
    expect(s[0].url).toBe('https://www.airbnb.com.br/s/Canad%C3%A1/homes');
  });
  it('quem vai morar vê também os sites locais de aluguel', () => {
    const nomes = housingFor('PT', 'Portugal', 'morar').map((x) => x.nome);
    expect(nomes).toContain('Airbnb');
    expect(nomes).toContain('Idealista');
  });
  it('intercâmbio começa por aluguel de média duração', () => expect(housingFor('DE', 'Alemanha', 'temporario')[0].tipo).toBe('media'));
});
