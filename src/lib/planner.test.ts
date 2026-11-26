import { describe, expect, it } from 'vitest';
import { docStatus, monthsToGoal, planRecommendations, totalAfter } from './planner';

describe('simulador (valores de referência da proposta)', () => {
  const base = { meta: 12000, inicial: 500, aporte: 640 };
  it('tempo estimado = ⌈(12000 − 500) ÷ 640⌉ = 18 meses', () => expect(monthsToGoal(base)).toBe(18));
  it('total em 18 meses = 500 + 640 × 18 = 12.020', () => expect(totalAfter(base, 18)).toBe(12020));
  it('aporte em reais a 6,20 = 3.968', () => expect(base.aporte * 6.2).toBeCloseTo(3968));
  it('meta já atingida = 0 meses', () => expect(monthsToGoal({ meta: 1000, inicial: 2000, aporte: 100 })).toBe(0));
});

describe('alertas de documentos', () => {
  const now = new Date('2026-11-19T00:00:00');
  const embarque = new Date('2027-06-01T00:00:00');
  const pass = (validade: string) => ({ id: 'p', nome: 'Passaporte', categoria: 'Identificação' as const, possui: true, validade });
  it('passaporte vencido', () => expect(docStatus(pass('2026-01-01'), embarque, now)).toBe('Vencido'));
  it('passaporte com < 6 meses na data de embarque = Atenção', () => expect(docStatus(pass('2027-10-01'), embarque, now)).toBe('Atenção'));
  it('passaporte com folga = Válido', () => expect(docStatus(pass('2030-01-01'), embarque, now)).toBe('Válido'));
  it('não possui = Pendente', () => expect(docStatus({ ...pass('2030-01-01'), possui: false }, embarque, now)).toBe('Pendente'));
});

describe('próximos passos', () => {
  const base = { objetivo: 'turismo' as const, embarque: '2027-06-01', idiomasFalados: ['Português'], cidadanias: ['BR'], destinoNome: 'Portugal', idiomaLocal: 'Português' };
  it('sem passaporte pede para emitir', () => expect(planRecommendations({ ...base, passaporte: { possui: false } }).some((t) => /emissão do passaporte/.test(t))).toBe(true));
  it('passaporte vencendo < 6 meses após embarque', () => expect(planRecommendations({ ...base, passaporte: { possui: true, validade: '2027-09-01' } }).some((t) => /validade do passaporte/.test(t))).toBe(true));
  it('sugere idioma local que a pessoa não fala', () => expect(planRecommendations({ ...base, passaporte: { possui: true }, idiomaLocal: 'Japonês' }).some((t) => /aprender Japonês/.test(t))).toBe(true));
  it('perfil completo para Portugal = só a dica do objetivo', () => expect(planRecommendations({ ...base, passaporte: { possui: true, validade: '2032-01-01' } })).toHaveLength(1));
  it('outra cidadania gera aviso', () => expect(planRecommendations({ ...base, passaporte: { possui: true }, cidadanias: ['BR', 'IT'] }).some((t) => /outra cidadania/.test(t))).toBe(true));
});
