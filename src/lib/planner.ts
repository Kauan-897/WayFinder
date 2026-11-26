/** Regras de negócio puras (sem React): fáceis de testar e de portar para o backend. */
import type { ObjetivoViagem } from '../hooks/state';

// ---------- Simulador financeiro (seção 5 da proposta) ----------

export const SIM_LIMITS = {
  meta: { min: 9000, max: 18000, step: 500, base: 12000 },
  inicial: { min: 0, max: 5000, step: 100, base: 500 },
  aporte: { min: 200, max: 1500, step: 50, base: 640 },
} as const;

export interface SimInput {
  meta: number;
  inicial: number;
  aporte: number;
}

/**
 * Os valores do perfil ficam numa escala "base". Para moedas de valor unitário baixo
 * (iene, peso etc.) multiplicamos para os números ficarem realistas na tela.
 * Use o mesmo fator em todas as telas (simulador e visão geral).
 */
export function simScale(moeda: string) {
  if (['JPY', 'KRW', 'CLP', 'ARS'].includes(moeda)) return 150;
  if (['COP'].includes(moeda)) return 4000;
  if (['MXN', 'SEK', 'NOK', 'UYU'].includes(moeda)) return 10;
  return 1;
}

// ---------- "Seus próximos passos" (dicas personalizadas na Visão Geral) ----------

export interface RecommendationInput {
  objetivo: ObjetivoViagem;
  embarque: string; // AAAA-MM-DD
  passaporte?: { possui: boolean; validade?: string };
  idiomasFalados: string[];
  idiomaLocal?: string;
  cidadanias: string[];
  destinoNome: string;
}

export function planRecommendations(p: RecommendationInput): string[] {
  const out = [
    p.objetivo === 'morar'
      ? 'Pesquise a autorização de residência e trabalho adequada antes de comprar a passagem. Entrar como turista não dá direito a morar.'
      : p.objetivo === 'temporario'
        ? `Confirme qual visto cobre uma estadia longa em ${p.destinoNome} (estudo, trabalho temporário ou nômade digital) antes de embarcar.`
        : 'Confira as condições de entrada para o seu passaporte, a hospedagem e a passagem de volta no consulado.',
  ];

  if (!p.passaporte?.possui) {
    out.push('Comece pela emissão do passaporte e considere o prazo de atendimento da Polícia Federal até a sua data de partida.');
  } else if (p.passaporte.validade && p.embarque) {
    const folga = Date.parse(p.passaporte.validade) - Date.parse(p.embarque);
    if (folga < 180 * 86_400_000) {
      out.push('A validade do passaporte merece atenção: muitos países exigem 6 meses após a chegada. Veja se precisa renovar.');
    }
  }

  const fala = p.idiomasFalados.map((i) => i.trim().toLowerCase()).filter(Boolean);
  if (p.idiomaLocal && !fala.includes(p.idiomaLocal.toLowerCase())) {
    out.push(`Reserve tempo para aprender ${p.idiomaLocal} e facilitar sua adaptação.`);
  }

  if (p.cidadanias.some((c) => c.toUpperCase() !== 'BR')) {
    out.push('Sua outra cidadania pode mudar os requisitos. Confirme os direitos com a autoridade do destino; não presuma isenção automática.');
  }
  return out;
}

/** Tempo estimado = ⌈(Meta − Inicial) ÷ Aporte⌉ */
export function monthsToGoal({ meta, inicial, aporte }: SimInput) {
  if (inicial >= meta) return 0;
  if (aporte <= 0) return Infinity;
  return Math.ceil((meta - inicial) / aporte);
}

/** Total acumulado após N meses = Inicial + Aporte × N */
export function totalAfter({ inicial, aporte }: SimInput, months: number) {
  return inicial + aporte * months;
}

export function projection(input: SimInput, rate: number) {
  const n = monthsToGoal(input);
  const horizon = Number.isFinite(n) ? Math.max(n, 1) + 2 : 24;
  return Array.from({ length: horizon + 1 }, (_, m) => {
    const eur = totalAfter(input, m);
    return { mes: m, eur, brl: eur * rate, meta: input.meta };
  });
}

/** Quanto guardar por mês para chegar à meta até a data de embarque. */
export function requiredMonthly(input: SimInput, departure: Date, now = new Date()) {
  const months = monthsBetween(now, departure);
  if (months <= 0) return null;
  return Math.max(0, Math.ceil((input.meta - input.inicial) / months));
}

export function monthsBetween(a: Date, b: Date) {
  return (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
}

// ---------- Inventário de documentos (alertas de validade + regras por destino) ----------

export type DocCategory = 'Identificação' | 'Cartório/Tradução' | 'Saúde/Seguro' | 'Financeiro';
export type DocStatus = 'Válido' | 'Atenção' | 'Vencido' | 'Pendente';

export interface DocItem {
  id: string;
  nome: string;
  categoria: DocCategory;
  validade?: string; // AAAA-MM-DD
  possui: boolean;
  origemDestino?: string; // Ex: 'PT', 'US' para identificar itens gerados automaticamente
}

/**
 * Regra: passaporte com menos de 6 meses de validade na data de embarque = Atenção
 * (muitos países exigem pelo menos 3 a 6 meses). Os outros documentos entram em
 * Atenção quando faltam menos de 90 dias para vencer.
 */
export function docStatus(doc: DocItem, departure?: Date, now = new Date()): DocStatus {
  if (!doc.possui) return 'Pendente';
  if (!doc.validade) return 'Válido';
  const exp = new Date(doc.validade + 'T00:00:00');
  if (exp < now) return 'Vencido';
  const isPassport = /passaporte/i.test(doc.nome);
  const ref = isPassport && departure && departure > now ? departure : now;
  const limit = new Date(ref);
  if (isPassport) limit.setMonth(limit.getMonth() + 6);
  else limit.setDate(limit.getDate() + 90);
  return exp < limit ? 'Atenção' : 'Válido';
}

export const DEFAULT_DOCS: DocItem[] = [
  { id: 'passaporte', nome: 'Passaporte válido', categoria: 'Identificação', possui: false },
  { id: 'rg', nome: 'RG / CIN atualizado', categoria: 'Identificação', possui: true },
  { id: 'seguro', nome: 'Seguro-viagem / saúde', categoria: 'Saúde/Seguro', possui: false },
  { id: 'extrato', nome: 'Comprovante de meios financeiros', categoria: 'Financeiro', possui: false },
  { id: 'hospedagem', nome: 'Comprovante de hospedagem / reserva inicial', categoria: 'Identificação', possui: false },
];

const COUNTRY_SPECIFIC_DOCS: Record<string, { all?: DocItem[]; longStay?: DocItem[] }> = {
  PT: {
    all: [
      { id: 'pt-seguro-schengen', nome: 'Seguro-viagem Schengen (cobertura mín. € 30.000)', categoria: 'Saúde/Seguro', possui: false, origemDestino: 'PT' },
    ],
    longStay: [
      { id: 'pt-nif', nome: 'NIF (Número de Identificação Fiscal de Portugal)', categoria: 'Financeiro', possui: false, origemDestino: 'PT' },
      { id: 'pt-visto', nome: 'Visto D1 / D7 / D8 / Procura de Trabalho ou CPLP', categoria: 'Identificação', possui: false, origemDestino: 'PT' },
      { id: 'pt-antecedentes', nome: 'Antecedentes criminais (PF) com Apostila de Haia', categoria: 'Cartório/Tradução', possui: false, origemDestino: 'PT' },
    ],
  },
  ES: {
    all: [
      { id: 'es-seguro-schengen', nome: 'Seguro-viagem Schengen (cobertura mín. € 30.000)', categoria: 'Saúde/Seguro', possui: false, origemDestino: 'ES' },
    ],
    longStay: [
      { id: 'es-nie', nome: 'Solicitação de NIE / Empadronamiento', categoria: 'Identificação', possui: false, origemDestino: 'ES' },
      { id: 'es-antecedentes', nome: 'Antecedentes criminais apostilados + tradução juramentada', categoria: 'Cartório/Tradução', possui: false, origemDestino: 'ES' },
    ],
  },
  DE: {
    all: [
      { id: 'de-seguro-schengen', nome: 'Seguro-viagem / saúde aceito na Alemanha', categoria: 'Saúde/Seguro', possui: false, origemDestino: 'DE' },
    ],
    longStay: [
      { id: 'de-anmeldung', nome: 'Agendamento de Anmeldung (registro de endereço)', categoria: 'Identificação', possui: false, origemDestino: 'DE' },
      { id: 'de-diploma', nome: 'Diploma reconhecido (Anabin) / tradução juramentada', categoria: 'Cartório/Tradução', possui: false, origemDestino: 'DE' },
    ],
  },
  IE: {
    longStay: [
      { id: 'ie-carta-escola', nome: 'Carta de matrícula / oferta de trabalho + comprovante financeiro', categoria: 'Financeiro', possui: false, origemDestino: 'IE' },
      { id: 'ie-pps', nome: 'Agendamento de IRP / PPS Number na Irlanda', categoria: 'Identificação', possui: false, origemDestino: 'IE' },
    ],
  },
  IT: {
    all: [
      { id: 'it-seguro-schengen', nome: 'Seguro-viagem Schengen (cobertura mín. € 30.000)', categoria: 'Saúde/Seguro', possui: false, origemDestino: 'IT' },
    ],
    longStay: [
      { id: 'it-codice', nome: 'Codice Fiscale italiano', categoria: 'Financeiro', possui: false, origemDestino: 'IT' },
      { id: 'it-certidoes', nome: 'Certidões civis apostiladas e traduzidas', categoria: 'Cartório/Tradução', possui: false, origemDestino: 'IT' },
    ],
  },
  US: {
    all: [
      { id: 'us-visto', nome: 'Visto Americano válido (B1/B2, F-1 ou trabalho)', categoria: 'Identificação', possui: false, origemDestino: 'US' },
    ],
  },
  CA: {
    all: [
      { id: 'ca-eta', nome: 'Autorização eTA ou Visto Canadense aprovado', categoria: 'Identificação', possui: false, origemDestino: 'CA' },
    ],
  },
  GB: {
    all: [
      { id: 'gb-eta', nome: 'UK ETA (Autorização Eletrônica de Viagem) ou Visto', categoria: 'Identificação', possui: false, origemDestino: 'GB' },
    ],
  },
  AU: {
    all: [
      { id: 'au-visto', nome: 'Visto Australiano online (ImmiAccount)', categoria: 'Identificação', possui: false, origemDestino: 'AU' },
    ],
  },
  JP: {
    all: [
      { id: 'jp-visit-web', nome: 'Cadastro prévio no Visit Japan Web (QR Code)', categoria: 'Identificação', possui: false, origemDestino: 'JP' },
    ],
  },
  AR: {
    longStay: [
      { id: 'ar-mercosul', nome: 'Antecedentes criminais apostilados para Residência Mercosul', categoria: 'Cartório/Tradução', possui: false, origemDestino: 'AR' },
    ],
  },
  UY: {
    longStay: [
      { id: 'uy-mercosul', nome: 'Certidão de nascimento + antecedentes apostilados (Mercosul)', categoria: 'Cartório/Tradução', possui: false, origemDestino: 'UY' },
    ],
  },
};

/**
 * Gera a lista de documentos recomendada para o país de destino e objetivo,
 * preservando tudo o que o usuário já marcou ou preencheu antes.
 */
export function buildDocsForPlan(
  destino: string,
  objetivo: ObjetivoViagem = 'morar',
  existingDocs: DocItem[] = []
): DocItem[] {
  const isLongStay = objetivo === 'morar' || objetivo === 'temporario';
  const recommended: DocItem[] = [...DEFAULT_DOCS];

  if (isLongStay) {
    recommended.push(
      { id: 'nascimento', nome: 'Certidão de nascimento/casamento apostilada', categoria: 'Cartório/Tradução', possui: false },
      { id: 'antecedentes', nome: 'Antecedentes criminais (PF) apostilado', categoria: 'Cartório/Tradução', possui: false },
    );
  }

  if (objetivo === 'morar') {
    recommended.push(
      { id: 'diploma', nome: 'Diploma e histórico com tradução juramentada', categoria: 'Cartório/Tradução', possui: false },
      { id: 'ir', nome: 'Comunicação de Saída Definitiva do País (Receita Federal)', categoria: 'Financeiro', possui: false },
    );
  }

  const countryPack = COUNTRY_SPECIFIC_DOCS[destino];
  if (countryPack?.all) recommended.push(...countryPack.all);
  if (isLongStay && countryPack?.longStay) recommended.push(...countryPack.longStay);

  // Mantém itens personalizados criados pelo usuário e preserva status/validade dos existentes
  const byId = new Map(existingDocs.map((d) => [d.id, d]));
  const customDocs = existingDocs.filter((d) => d.id.startsWith('custom-'));

  const merged = recommended.map((item) => {
    const saved = byId.get(item.id);
    return saved ? { ...item, possui: saved.possui, validade: saved.validade } : item;
  });

  return [...merged, ...customDocs];
}

// ---------- Checklists de embarque ----------

export const CHECKLISTS = {
  '30 dias antes': [
    'Conferir validade do passaporte (mínimo de 6 meses após a chegada)',
    'Apostilar certidões e antecedentes',
    'Contratar seguro-saúde/viagem',
    'Abrir conta multimoeda e comprar parte da reserva em moeda forte',
    'Comunicar saída definitiva à Receita, se for morar fora',
  ],
  '7 dias antes': [
    'Imprimir e salvar em nuvem cópias de todos os documentos',
    'Confirmar hospedagem dos primeiros dias',
    'Avisar o banco sobre o uso do cartão no exterior',
    'Instalar um chip internacional ou eSIM',
  ],
  'Dia da viagem': [
    'Passaporte, visto ou autorização e passagem de volta à mão',
    'Comprovante de hospedagem e de meios financeiros',
    'Remédios com receita traduzida',
  ],
} as const;