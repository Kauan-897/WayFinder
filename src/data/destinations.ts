import type { Profile } from '../hooks/state';

export type VisaStatus =
  | 'isento'
  | 'autorizacao'
  | 'visto'
  | 'documento-mercosul';

export interface ShortStayRule {
  status: VisaStatus;
  resumo: string;
  detalhe: string;
  link?: { label: string; url: string };
}

export interface Destination {
  code: string;
  nome: string;
  moeda: string;
  schengen: boolean;
  idiomas: string[];
  wikiTitulo: string;
  monumento: string;
  wikiMonumento: string;
  curtaDuracao: ShortStayRule;
  caminhosResidencia: string[];
  docFiscal: string;
  primeirosPassos: { moradia: string; trabalhoFiscal: string };
  linksOficiais: { label: string; url: string }[];
  revisadoEm: string;
}

const ETIAS = {
  label: 'ETIAS — site oficial da UE',
  url: 'https://travel-europe.europa.eu/etias_en',
};

const schengen = (extra = ''): ShortStayRule => ({
  status: 'isento',
  resumo: 'Isento de visto: até 90 dias a cada 180 dias (Espaço Schengen)',
  detalhe:
    'Turismo e negócios sem visto. Passaporte válido por pelo menos 3 meses após a saída, ' +
    'seguro-viagem com cobertura mínima de €30.000 e comprovação de meios financeiros. ' +
    'O ETIAS (autorização eletrônica prévia) foi aprovado pela UE: confira no site oficial se ' +
    'já está sendo exigido na data da sua viagem.' +
    extra,
  link: ETIAS,
});

const mercosul = (pais: string, url: string): ShortStayRule => ({
  status: 'documento-mercosul',
  resumo:
    'Mercosul: entrada sem visto com RG ou passaporte válido (até 90 dias)',
  detalhe: `Para brasileiros e cidadãos do Mercosul, basta apresentar RG em bom estado (menos de 10 anos) ou passaporte válido. CNH não é aceita.`,
  link: { label: `Imigração — ${pais}`, url },
});

export const DESTINATIONS: Destination[] = [
  {
    code: 'PT',
    nome: 'Portugal',
    moeda: 'EUR',
    schengen: true,
    idiomas: ['Português', 'Inglês'],
    wikiTitulo: 'Portugal',
    monumento: 'Torre de Belém, Lisboa',
    wikiMonumento: 'Torre_de_Belém',
    curtaDuracao: schengen(),
    caminhosResidencia: [
      'Visto de procura de trabalho',
      'Visto D1 (trabalho)',
      'Visto D7 (rendimentos)',
      'Visto D8 (nômade digital)',
      'Visto D4 (estudo)',
      'Acordo CPLP',
    ],
    docFiscal: 'NIF (Número de Identificação Fiscal) e NISS',
    primeirosPassos: {
      moradia:
        'Contratos costumam pedir caução de 1 a 2 meses e fiador ou rendas adiantadas.',
      trabalhoFiscal:
        'Tire o NIF logo no início (pedido para alugar, abrir conta e trabalhar).',
    },
    linksOficiais: [
      { label: 'Vistos — MNE Portugal', url: 'https://vistos.mne.gov.pt' },
      { label: 'AIMA Portugal', url: 'https://aima.gov.pt' },
    ],
    revisadoEm: '2026-11',
  },
  {
    code: 'ES',
    nome: 'Espanha',
    moeda: 'EUR',
    schengen: true,
    idiomas: ['Espanhol', 'Inglês'],
    wikiTitulo: 'Espanha',
    monumento: 'Sagrada Família, Barcelona',
    wikiMonumento: 'Templo_Expiatório_da_Sagrada_Família',
    curtaDuracao: schengen(),
    caminhosResidencia: [
      'Visto de trabalho',
      'Visto de estudante',
      'Residência não lucrativa',
      'Visto nômade digital',
    ],
    docFiscal: 'NIE (Número de Identidad de Extranjero) e TIE',
    primeirosPassos: {
      moradia:
        'Comum pedirem fiança de 1 a 2 meses e comprovante de renda. Faça o empadronamiento na prefeitura.',
      trabalhoFiscal:
        'NIE e número da Seguridad Social são necessários para trabalhar.',
    },
    linksOficiais: [
      {
        label: 'Ministério de Assuntos Exteriores',
        url: 'https://www.exteriores.gob.es',
      },
    ],
    revisadoEm: '2026-11',
  },
  {
    code: 'IT',
    nome: 'Itália',
    moeda: 'EUR',
    schengen: true,
    idiomas: ['Italiano', 'Inglês'],
    wikiTitulo: 'Itália',
    monumento: 'Coliseu de Roma',
    wikiMonumento: 'Coliseu',
    curtaDuracao: schengen(
      ' Sobre cidadania italiana por descendência: confira as regras atualizadas antes de planejar por esse caminho.'
    ),
    caminhosResidencia: [
      'Trabalho subordinado (Decreto Flussi)',
      'Visto de estudo',
      'Visto de nômade digital',
    ],
    docFiscal: 'Codice Fiscale',
    primeirosPassos: {
      moradia:
        'A caução costuma ser de 2 a 3 meses. Procure contratos registrados.',
      trabalhoFiscal:
        'O Codice Fiscale é pedido para quase tudo (contrato, banco, celular).',
    },
    linksOficiais: [
      { label: 'Visti per l’Italia', url: 'https://vistoperitalia.esteri.it' },
    ],
    revisadoEm: '2026-11',
  },
  {
    code: 'DE',
    nome: 'Alemanha',
    moeda: 'EUR',
    schengen: true,
    idiomas: ['Alemão', 'Inglês'],
    wikiTitulo: 'Alemanha',
    monumento: 'Portão de Brandemburgo, Berlim',
    wikiMonumento: 'Portão_de_Brandemburgo',
    curtaDuracao: schengen(),
    caminhosResidencia: [
      'Chancenkarte (Cartão de Oportunidade)',
      'Cartão Azul da UE (Blue Card)',
      'Visto de estudo ou idioma',
    ],
    docFiscal: 'Steuer-ID (após a Anmeldung)',
    primeirosPassos: {
      moradia:
        'A caução (Kaution) pode chegar a 3 aluguéis frios. A Anmeldung deve ser feita em até 14 dias.',
      trabalhoFiscal:
        'Seguro-saúde é obrigatório; a Steuer-ID chega pelo correio após a Anmeldung.',
    },
    linksOficiais: [
      {
        label: 'Make it in Germany',
        url: 'https://www.make-it-in-germany.com',
      },
    ],
    revisadoEm: '2026-11',
  },
  {
    code: 'IE',
    nome: 'Irlanda',
    moeda: 'EUR',
    schengen: false,
    idiomas: ['Inglês'],
    wikiTitulo: 'República da Irlanda',
    monumento: 'Falésias de Moher',
    wikiMonumento: 'Falésias_de_Moher',
    curtaDuracao: {
      status: 'isento',
      resumo:
        'Isento de visto para turismo (até 90 dias decididos na imigração)',
      detalhe:
        'A Irlanda não faz parte de Schengen. Leve comprovante de hospedagem, recursos financeiros e passagem de volta.',
      link: {
        label: 'Irish Immigration Service',
        url: 'https://www.irishimmigration.ie',
      },
    },
    caminhosResidencia: [
      'Critical Skills Employment Permit',
      'General Employment Permit',
      'Estudante (Stamp 2)',
    ],
    docFiscal: 'PPS Number',
    primeirosPassos: {
      moradia:
        'O mercado de aluguel em Dublin é concorrido. A caução costuma ser de 1 mês.',
      trabalhoFiscal: 'Você precisa do PPS Number para trabalhar legalmente.',
    },
    linksOficiais: [
      {
        label: 'Irish Immigration Service',
        url: 'https://www.irishimmigration.ie',
      },
    ],
    revisadoEm: '2026-11',
  },
  {
    code: 'FR',
    nome: 'França',
    moeda: 'EUR',
    schengen: true,
    idiomas: ['Francês', 'Inglês'],
    wikiTitulo: 'França',
    monumento: 'Torre Eiffel, Paris',
    wikiMonumento: 'Torre_Eiffel',
    curtaDuracao: schengen(),
    caminhosResidencia: [
      'Passeport Talent',
      'Visto de estudante',
      'Visto de trabalho assalariado',
    ],
    docFiscal: 'Numéro fiscal e Sécurité Sociale',
    primeirosPassos: {
      moradia:
        'Proprietários pedem dossiê com fiador (garant). O serviço Visale pode servir de garantia.',
      trabalhoFiscal:
        'Valide o visto de longa duração online (VLS-TS) nos primeiros meses.',
    },
    linksOficiais: [
      { label: 'France-Visas', url: 'https://france-visas.gouv.fr' },
    ],
    revisadoEm: '2026-11',
  },
  {
    code: 'NL',
    nome: 'Países Baixos',
    moeda: 'EUR',
    schengen: true,
    idiomas: ['Holandês', 'Inglês'],
    wikiTitulo: 'Países Baixos',
    monumento: 'Canais de Amsterdã',
    wikiMonumento: 'Canais_de_Amesterdão',
    curtaDuracao: schengen(),
    caminhosResidencia: [
      'Highly Skilled Migrant (kennismigrant)',
      'Estudante',
      'Blue Card UE',
    ],
    docFiscal: 'BSN (Burgerservicenummer)',
    primeirosPassos: {
      moradia:
        'Há pouca oferta de moradia. A caução costuma ser de 1 a 2 meses.',
      trabalhoFiscal:
        'Você recebe o BSN ao se registrar na prefeitura (gemeente).',
    },
    linksOficiais: [{ label: 'IND Holanda', url: 'https://ind.nl/en' }],
    revisadoEm: '2026-11',
  },
  {
    code: 'CH',
    nome: 'Suíça',
    moeda: 'CHF',
    schengen: true,
    idiomas: ['Alemão', 'Francês', 'Italiano', 'Inglês'],
    wikiTitulo: 'Suíça',
    monumento: 'Monte Cervino (Matterhorn)',
    wikiMonumento: 'Cervino',
    curtaDuracao: schengen(),
    caminhosResidencia: [
      'Permissão B (contrato de trabalho)',
      'Visto de estudante',
      'Reagrupamento familiar',
    ],
    docFiscal: 'Número AVS / AHV e permissão cantonal',
    primeirosPassos: {
      moradia:
        'Exige comprovação de renda de ~3x o valor do aluguel e seguro de responsabilidade civil.',
      trabalhoFiscal:
        'Registre-se no município (Gemeinde/Commune) em até 14 dias após a chegada.',
    },
    linksOficiais: [
      {
        label: 'SEM — Secretaria de Migração',
        url: 'https://www.sem.admin.ch',
      },
    ],
    revisadoEm: '2026-11',
  },
  {
    code: 'SE',
    nome: 'Suécia',
    moeda: 'SEK',
    schengen: true,
    idiomas: ['Sueco', 'Inglês'],
    wikiTitulo: 'Suécia',
    monumento: 'Gamla Stan, Estocolmo',
    wikiMonumento: 'Gamla_Stan',
    curtaDuracao: schengen(),
    caminhosResidencia: [
      'Work Permit (oferta de emprego)',
      'Residence Permit for Studies',
      'EU Blue Card',
    ],
    docFiscal: 'Personnummer (Skatteverket)',
    primeirosPassos: {
      moradia:
        'Fila oficial (bostadskö) é longa; no início busca-se sublocação (andra hand).',
      trabalhoFiscal:
        'O Personnummer é essencial para banco digital (BankID) e saúde.',
    },
    linksOficiais: [
      { label: 'Migrationsverket', url: 'https://www.migrationsverket.se' },
    ],
    revisadoEm: '2026-11',
  },
  {
    code: 'NO',
    nome: 'Noruega',
    moeda: 'NOK',
    schengen: true,
    idiomas: ['Norueguês', 'Inglês'],
    wikiTitulo: 'Noruega',
    monumento: 'Fiorde de Geiranger',
    wikiMonumento: 'Fiorde_de_Geiranger',
    curtaDuracao: schengen(),
    caminhosResidencia: [
      'Skilled Worker Visa',
      'Study Permit',
      'Job Seeker (recém-formados)',
    ],
    docFiscal: 'D-number ou Fødselsnummer (ID nacional)',
    primeirosPassos: {
      moradia:
        'Caução fica bloqueada em conta bancária específica (depositumskonto) em nome do inquilino.',
      trabalhoFiscal:
        'Agende atendimento na Skatteetaten para cartão fiscal e ID.',
    },
    linksOficiais: [{ label: 'UDI Noruega', url: 'https://www.udi.no/en/' }],
    revisadoEm: '2026-11',
  },
  {
    code: 'AR',
    nome: 'Argentina',
    moeda: 'ARS',
    schengen: false,
    idiomas: ['Espanhol', 'Português'],
    wikiTitulo: 'Argentina',
    monumento: 'Obelisco de Buenos Aires',
    wikiMonumento: 'Obelisco_de_Buenos_Aires',
    curtaDuracao: mercosul(
      'Argentina',
      'https://www.argentina.gob.ar/interior/migraciones'
    ),
    caminhosResidencia: [
      'Residência temporária Mercosul (2 anos)',
      'Visto de estudante',
    ],
    docFiscal: 'DNI e CUIL/CUIT',
    primeirosPassos: {
      moradia: 'Contratos costumam pedir "garantía" (fiador ou seguro-caução).',
      trabalhoFiscal:
        'Com a residência Mercosul em trâmite, você já pode pedir o CUIL.',
    },
    linksOficiais: [
      {
        label: 'Migraciones Argentina',
        url: 'https://www.argentina.gob.ar/interior/migraciones',
      },
    ],
    revisadoEm: '2026-11',
  },
  {
    code: 'UY',
    nome: 'Uruguai',
    moeda: 'UYU',
    schengen: false,
    idiomas: ['Espanhol', 'Português'],
    wikiTitulo: 'Uruguai',
    monumento: 'Palácio Salvo, Montevidéu',
    wikiMonumento: 'Palácio_Salvo',
    curtaDuracao: mercosul(
      'Uruguai',
      'https://www.gub.uy/tramites/residencia-legal'
    ),
    caminhosResidencia: [
      'Residência permanente Mercosul direta',
      'Residência fiscal',
    ],
    docFiscal: 'Cédula de Identidad Uruguaya e RUT',
    primeirosPassos: {
      moradia: 'Exigem garantia de aluguel (ANDA, Contaduría ou seguradora).',
      trabalhoFiscal:
        'Processo de residência Mercosul é simples e pode ser iniciado online.',
    },
    linksOficiais: [
      {
        label: 'Gub.uy — Residência Legal',
        url: 'https://www.gub.uy/tramites/residencia-legal',
      },
    ],
    revisadoEm: '2026-11',
  },
  {
    code: 'CL',
    nome: 'Chile',
    moeda: 'CLP',
    schengen: false,
    idiomas: ['Espanhol'],
    wikiTitulo: 'Chile',
    monumento: 'Torres del Paine',
    wikiMonumento: 'Parque_Nacional_Torres_del_Paine',
    curtaDuracao: mercosul('Chile', 'https://serviciomigraciones.cl'),
    caminhosResidencia: [
      'Residencia Temporal Mercosur',
      'Visto de trabalho',
      'Visto de estudante',
    ],
    docFiscal: 'RUT (Rol Único Tributario) e Cédula para Estrangeiros',
    primeirosPassos: {
      moradia:
        'Pedem comprovante de renda (liquidaciones) e garantia de 1 a 2 meses.',
      trabalhoFiscal:
        'Solicite o visto antes de viajar pelo portal do Servicio Nacional de Migraciones.',
    },
    linksOficiais: [
      {
        label: 'Servicio Nacional de Migraciones',
        url: 'https://serviciomigraciones.cl',
      },
    ],
    revisadoEm: '2026-11',
  },
  {
    code: 'CO',
    nome: 'Colômbia',
    moeda: 'COP',
    schengen: false,
    idiomas: ['Espanhol'],
    wikiTitulo: 'Colômbia',
    monumento: 'Cartagena das Índias',
    wikiMonumento: 'Cartagena_das_Índias',
    curtaDuracao: mercosul('Colômbia', 'https://www.migracioncolombia.gov.co'),
    caminhosResidencia: [
      'Visa Migrante Mercosur (M)',
      'Visa Nómada Digital (V)',
      'Visa de Estudiante',
    ],
    docFiscal: 'Cédula de Extranjería e RUT (DIAN)',
    primeirosPassos: {
      moradia:
        'Muitos apartamentos mobiliados aceitam contrato direto sem fiador para estrangeiros.',
      trabalhoFiscal: 'Preencha o formulário Check-Mig antes de embarcar.',
    },
    linksOficiais: [
      {
        label: 'Cancillería Colômbia',
        url: 'https://www.cancilleria.gov.co/tramites_servicios/visa',
      },
    ],
    revisadoEm: '2026-11',
  },
  {
    code: 'MX',
    nome: 'México',
    moeda: 'MXN',
    schengen: false,
    idiomas: ['Espanhol', 'Inglês'],
    wikiTitulo: 'México',
    monumento: 'Chichén Itzá',
    wikiMonumento: 'Chichén_Itzá',
    curtaDuracao: {
      status: 'isento',
      resumo:
        'Isento de visto para turismo de até 180 dias (com passaporte válido)',
      detalhe:
        'Apresente passagem de volta, reserva de hospedagem e comprovação financeira na imigração.',
      link: { label: 'INM México', url: 'https://www.gob.mx/inm' },
    },
    caminhosResidencia: [
      'Residencia Temporal por Solvencia Económica',
      'Oferta de emprego',
      'Estudante',
    ],
    docFiscal: 'CURP e RFC (SAT)',
    primeirosPassos: {
      moradia:
        'Proprietários pedem depósito de 1 mês e aval (fiador com imóvel) ou póliza jurídica.',
      trabalhoFiscal:
        'Vistos de residência devem ser solicitados no consulado antes de viajar.',
    },
    linksOficiais: [
      { label: 'SRE México — Vistos', url: 'https://consulmex.sre.gob.mx' },
    ],
    revisadoEm: '2026-11',
  },
  {
    code: 'JP',
    nome: 'Japão',
    moeda: 'JPY',
    schengen: false,
    idiomas: ['Japonês', 'Inglês'],
    wikiTitulo: 'Japão',
    monumento: 'Monte Fuji',
    wikiMonumento: 'Monte_Fuji',
    curtaDuracao: {
      status: 'isento',
      resumo:
        'Isenção de visto para turismo de até 90 dias (acordo de reciprocidade)',
      detalhe:
        'Válido para passaporte comum brasileiro em viagens de curta duração. Preencha o Visit Japan Web antes do embarque.',
      link: {
        label: 'MOFA Japão — Vistos',
        url: 'https://www.mofa.go.jp/j_info/visit/visa/index.html',
      },
    },
    caminhosResidencia: [
      'Visto para descendentes (Nikkei)',
      'Trabalho qualificado',
      'Estudante',
    ],
    docFiscal: 'My Number e Zairyu Card',
    primeirosPassos: {
      moradia:
        'Há taxas iniciais (reikin e shikikin) e exigência de empresa garantidora.',
      trabalhoFiscal: 'Registre o endereço na prefeitura em até 14 dias.',
    },
    linksOficiais: [
      {
        label: 'MOFA Japão',
        url: 'https://www.mofa.go.jp/j_info/visit/visa/index.html',
      },
    ],
    revisadoEm: '2026-11',
  },
  {
    code: 'KR',
    nome: 'Coreia do Sul',
    moeda: 'KRW',
    schengen: false,
    idiomas: ['Coreano', 'Inglês'],
    wikiTitulo: 'Coreia do Sul',
    monumento: 'Palácio Gyeongbokgung, Seul',
    wikiMonumento: 'Gyeongbokgung',
    curtaDuracao: {
      status: 'isento',
      resumo: 'Isento de visto para turismo de até 90 dias (K-ETA temporariamente isento para brasileiros)',
      detalhe: 'Verifique antes do voo se a isenção do K-ETA continua vigente para a data da sua viagem.',
      link: { label: 'K-ETA Oficial', url: 'https://www.k-eta.go.kr' },
    },
    caminhosResidencia: ['Visto D-2 / D-4 (Estudo)', 'Visto E-7 (Profissional)', 'Visto F-1-D (Workcation)'],
    docFiscal: 'ARC (Residence Card)',
    primeirosPassos: {
      moradia: 'Modelo comum usa depósito alto (Jeonse) ou depósito médio + aluguel mensal (Wolse).',
      trabalhoFiscal: 'Solicite o Residence Card no escritório de imigração em até 90 dias.',
    },
    linksOficiais: [{ label: 'Hi Korea', url: 'https://www.hikorea.go.kr' }],
    revisadoEm: '2026-11',
  },
  {
    code: 'AE',
    nome: 'Emirados Árabes',
    moeda: 'AED',
    schengen: false,
    idiomas: ['Árabe', 'Inglês'],
    wikiTitulo: 'Emirados Árabes Unidos',
    monumento: 'Burj Khalifa, Dubai',
    wikiMonumento: 'Burj_Khalifa',
    curtaDuracao: {
      status: 'isento',
      resumo: 'Isento de visto: até 90 dias a cada 180 dias (acordo Brasil–EAU)',
      detalhe: 'Passaporte deve ter validade mínima de 6 meses na data de entrada.',
      link: { label: 'GDRFA Dubai', url: 'https://www.gdrfad.gov.ae' },
    },
    caminhosResidencia: ['Virtual Working Programme (Dubai)', 'Green Visa', 'Visto de trabalho patrocinado'],
    docFiscal: 'Emirates ID',
    primeirosPassos: {
      moradia: 'Aluguéis anuais costumam ser pagos em 1 a 4 cheques; há opção de flats mensais.',
      trabalhoFiscal: 'O Emirates ID é obrigatório para abrir conta bancária e contratar serviços.',
    },
    linksOficiais: [{ label: 'ICP UAE', url: 'https://icp.gov.ae/en/' }],
    revisadoEm: '2026-11',
  },
  {
    code: 'GB',
    nome: 'Reino Unido',
    moeda: 'GBP',
    schengen: false,
    idiomas: ['Inglês'],
    wikiTitulo: 'Reino Unido',
    monumento: 'Big Ben, Londres',
    wikiMonumento: 'Big_Ben',
    curtaDuracao: {
      status: 'autorizacao',
      resumo: 'Autorização eletrônica ETA obrigatória antes de viajar (estadia até 6 meses)',
      detalhe: 'Solicitada online ou pelo app oficial UK ETA antes do embarque.',
      link: { label: 'GOV.UK — ETA', url: 'https://www.gov.uk/guidance/apply-for-an-electronic-travel-authorisation-eta' },
    },
    caminhosResidencia: ['Skilled Worker visa', 'Student visa', 'Global Talent visa'],
    docFiscal: 'National Insurance Number',
    primeirosPassos: {
      moradia: 'Caução limitada por lei a 5 semanas de aluguel. Proprietários verificam o "Right to Rent".',
      trabalhoFiscal: 'Peça o National Insurance Number logo após chegar.',
    },
    linksOficiais: [{ label: 'GOV.UK — Visas', url: 'https://www.gov.uk/browse/visas-immigration' }],
    revisadoEm: '2026-11',
  },
  {
    code: 'CA',
    nome: 'Canadá',
    moeda: 'CAD',
    schengen: false,
    idiomas: ['Inglês', 'Francês'],
    wikiTitulo: 'Canadá',
    monumento: 'Torre CN, Toronto',
    wikiMonumento: 'Torre_CN',
    curtaDuracao: {
      status: 'autorizacao',
      resumo: 'eTA (se teve visto canadense nos últimos 10 anos ou visto EUA válido) ou visto consular',
      detalhe: 'Confirme no site oficial do IRCC qual autorização se aplica ao seu passaporte.',
      link: { label: 'IRCC Canadá', url: 'https://www.canada.ca/en/immigration-refugees-citizenship.html' },
    },
    caminhosResidencia: ['Express Entry', 'Study Permit', 'Work Permit'],
    docFiscal: 'SIN (Social Insurance Number)',
    primeirosPassos: {
      moradia: 'Muitas províncias limitam a caução a meio mês ou 1 mês de aluguel.',
      trabalhoFiscal: 'Solicite o SIN no Service Canada assim que chegar.',
    },
    linksOficiais: [{ label: 'IRCC', url: 'https://www.canada.ca/en/immigration-refugees-citizenship.html' }],
    revisadoEm: '2026-11',
  },
  {
    code: 'US',
    nome: 'Estados Unidos',
    moeda: 'USD',
    schengen: false,
    idiomas: ['Inglês', 'Espanhol'],
    wikiTitulo: 'Estados Unidos',
    monumento: 'Estátua da Liberdade, Nova York',
    wikiMonumento: 'Estátua_da_Liberdade',
    curtaDuracao: {
      status: 'visto',
      resumo: 'Visto consular obrigatório (B1/B2 para turismo e negócios)',
      detalhe: 'Preencha o formulário DS-160, pague a taxa e agende entrevista no consulado.',
      link: { label: 'Travel.State.Gov', url: 'https://travel.state.gov' },
    },
    caminhosResidencia: ['H-1B (trabalho especializado)', 'F-1 (estudante)', 'Green Card'],
    docFiscal: 'SSN (Social Security Number)',
    primeirosPassos: {
      moradia: 'Sem histórico de crédito local (credit score), podem pedir depósito maior.',
      trabalhoFiscal: 'Só é permitido trabalhar com visto específico que autorize emprego.',
    },
    linksOficiais: [{ label: 'Travel.State.Gov', url: 'https://travel.state.gov' }],
    revisadoEm: '2026-11',
  },
  {
    code: 'AU',
    nome: 'Austrália',
    moeda: 'AUD',
    schengen: false,
    idiomas: ['Inglês'],
    wikiTitulo: 'Austrália',
    monumento: 'Ópera de Sydney',
    wikiMonumento: 'Ópera_de_Sydney',
    curtaDuracao: {
      status: 'visto',
      resumo: 'Visto online obrigatório (Visitor visa subclass 600)',
      detalhe: 'Solicitado pelo portal ImmiAccount antes da viagem.',
      link: { label: 'Home Affairs Austrália', url: 'https://immi.homeaffairs.gov.au' },
    },
    caminhosResidencia: ['Student visa (subclass 500)', 'Skilled visas (482 / 189 / 190)'],
    docFiscal: 'TFN (Tax File Number)',
    primeirosPassos: {
      moradia: 'Caução (bond) costuma ser de 4 semanas de aluguel depositada em órgão estadual.',
      trabalhoFiscal: 'Solicite o TFN online logo ao chegar.',
    },
    linksOficiais: [{ label: 'Home Affairs', url: 'https://immi.homeaffairs.gov.au' }],
    revisadoEm: '2026-11',
  },
];

export function getDestination(code: string) {
  return DESTINATIONS.find((d) => d.code === code);
}

export const NATIONALITIES = [
  { code: 'BR', label: 'Brasileira' },
  { code: 'PT', label: 'Portuguesa (UE)' },
  { code: 'IT', label: 'Italiana (UE)' },
  { code: 'ES', label: 'Espanhola (UE)' },
  { code: 'DE', label: 'Alemã (UE)' },
  { code: 'US', label: 'Americana' },
  { code: 'AR', label: 'Argentina' },
  { code: 'JP', label: 'Japonesa' },
];

const EU_COUNTRIES = ['PT', 'IT', 'ES', 'DE', 'FR', 'NL', 'IE', 'SE'];

export function visaForProfile(
  profile: Pick<Profile, 'nacionalidade' | 'cidadanias'>,
  dest: Destination
): ShortStayRule {
  const passports = profile.cidadanias?.length ? profile.cidadanias : [profile.nacionalidade];

  if (passports.includes(dest.code)) {
    return { status: 'isento', resumo: 'Você tem cidadania deste país', detalhe: 'Entrada e permanência livres, sem necessidade de visto.' };
  }
  if (passports.some((p) => EU_COUNTRIES.includes(p)) && (EU_COUNTRIES.includes(dest.code) || dest.code === 'CH' || dest.code === 'NO')) {
    return { status: 'isento', resumo: 'Livre circulação europeia (passaporte UE)', detalhe: 'Com sua cidadania europeia, você pode entrar, morar e trabalhar sem visto.' };
  }
  if (passports.includes('US') && ['GB', 'CA', 'JP', 'KR', 'AU', 'PT', 'ES', 'IT', 'DE', 'FR', 'NL', 'IE', 'CH', 'SE', 'NO'].includes(dest.code)) {
    return { status: 'isento', resumo: 'Isento de visto com passaporte americano', detalhe: 'Entrada facilitada para curta duração com seu passaporte dos EUA.' };
  }
  return dest.curtaDuracao;
}

export function visaFor(nationality: string, dest: Destination): ShortStayRule {
  return visaForProfile({ nacionalidade: nationality, cidadanias: [nationality] }, dest);
}

export interface RecommendedDestination {
  dest: Destination;
  score: number;
  visa: ShortStayRule;
  motivo: string;
}

export function topVisaFreeDestinations(profile: Profile): RecommendedDestination[] {
  const passports = profile.cidadanias?.length ? profile.cidadanias : [profile.nacionalidade];
  const idiomasFalados = new Set<string>();

  if (profile.idiomaNativo) idiomasFalados.add(profile.idiomaNativo.toLowerCase());
  if (profile.nivelIngles && profile.nivelIngles !== 'basico') idiomasFalados.add('inglês');
  if (profile.outrosIdiomas) {
    profile.outrosIdiomas
      .split(/[,;/]/)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
      .forEach((lang) => idiomasFalados.add(lang));
  }

  const ranked = DESTINATIONS.map((dest) => {
    const visa = visaForProfile(profile, dest);
    let score = 0;
    const motivos: string[] = [];

    if (visa.status === 'isento' || visa.status === 'documento-mercosul') {
      score += 65;
      motivos.push(visa.status === 'documento-mercosul' ? 'Entrada sem visto (Mercosul)' : 'Entrada sem visto');
    } else if (visa.status === 'autorizacao') {
      score += 35;
      motivos.push('Apenas autorização eletrônica');
    } else {
      score += 10;
      motivos.push('Exige visto prévio');
    }

    if (passports.includes(dest.code)) {
      score += 20;
      motivos.unshift('Passaporte local');
    } else if (passports.some((p) => EU_COUNTRIES.includes(p)) && EU_COUNTRIES.includes(dest.code)) {
      score += 15;
      motivos.unshift('Passaporte UE');
    }

    const destLangs = dest.idiomas.map((l) => l.toLowerCase());
    if (profile.idiomaNativo && destLangs.includes(profile.idiomaNativo.toLowerCase())) {
      score += 18;
      motivos.push(`Fala ${profile.idiomaNativo}`);
    } else if (destLangs.some((l) => idiomasFalados.has(l))) {
      score += 12;
      motivos.push('Idioma compatível');
    } else if (destLangs.includes('inglês') && profile.nivelIngles === 'basico') {
      score += 4;
    }

    return { dest, score: Math.min(99, score), visa, motivo: motivos.slice(0, 2).join(' · ') };
  });

  return ranked.sort((a, b) => b.score - a.score).slice(0, 10);
}