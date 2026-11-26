/**
 * Base legal brasileira que importa para quem vai sair do país.
 *
 * Fonte dos textos: repositório https://github.com/ctresb/leis (Markdown com cabeçalho YAML
 * e link para a publicação oficial em normas.leg.br). Os trechos abaixo foram copiados dos
 * arquivos citados em `arquivo`. Para atualizar ou buscar o texto integral, rode
 * `npm run sync:leis`, que baixa esses arquivos e gera public/leis/*.md.
 *
 * Aviso do próprio repositório: os textos são informativos e não substituem o Diário Oficial.
 */

export interface LegalRef {
  id: string;
  titulo: string;
  ementa: string;
  arquivo: string; // caminho no repositório ctresb/leis
  urn: string;
  artigos: { ref: string; texto: string }[];
  impacto: string; // por que isso importa para o usuário do Wayfinder
  tags: ('passaporte' | 'emigrante' | 'menores' | 'documentos' | 'obrigacoes')[];
}

export const LEIS_REPO = 'https://github.com/ctresb/leis/blob/master/';
export const LEIS_RAW = 'https://raw.githubusercontent.com/ctresb/leis/master/';
export const normasUrl = (urn: string) => `https://normas.leg.br/?urn=${urn}`;

export const LEGAL_BASE: LegalRef[] = [
  {
    id: 'dec-5978-2006',
    titulo: 'Decreto nº 5.978/2006 — Regulamento de Documentos de Viagem',
    ementa: 'Regulamenta os documentos de viagem, incluindo o passaporte comum.',
    arquivo: 'federal/decretos/2006/dec-5978-2006-12-04.md',
    urn: 'urn:lex:br:federal:decreto:2006-12-04;5978',
    artigos: [
      {
        ref: 'Art. 20',
        texto:
          'São condições gerais para a obtenção do passaporte comum, no Brasil: I - ser brasileiro; II - comprovar sua identidade e demais dados pessoais [...]; III - estar quite com a justiça eleitoral e o serviço militar obrigatório; IV - recolher a taxa ou emolumento devido; V - submeter-se à coleta de dados biométricos; e VI - não ser procurado pela Justiça nem impedido judicialmente de obter passaporte.',
      },
      {
        ref: 'Art. 21',
        texto:
          'O requerimento para obtenção de qualquer documento de viagem, no Brasil, deverá ser apresentado, pessoalmente, pelo interessado, acompanhado dos documentos originais exigidos [...].',
      },
    ],
    impacto: 'Esta é a checklist oficial do passaporte. O Wayfinder usa o Art. 20 para montar os itens pendentes.',
    tags: ['passaporte', 'documentos'],
  },
  {
    id: 'lei-4737-1965',
    titulo: 'Lei nº 4.737/1965 — Código Eleitoral',
    ementa: 'Institui o Código Eleitoral.',
    arquivo: 'federal/leis-ordinarias/1965/lei-4737-1965-07-15.md',
    urn: 'urn:lex:br:federal:lei:1965-07-15;4737',
    artigos: [
      {
        ref: 'Art. 7º, § 1º, V',
        texto: 'Sem a prova de que votou na última eleição, pagou a respectiva multa ou de que se justificou devidamente, não poderá o eleitor: [...] V - obter passaporte ou carteira de identidade;',
      },
      {
        ref: 'Art. 7º, § 4º',
        texto: 'O disposto no inciso V do § 1º não se aplica ao eleitor no exterior que requeira novo passaporte para identificação e retorno ao Brasil.',
      },
    ],
    impacto: 'Verifique se você está quite com a Justiça Eleitoral antes de agendar o passaporte.',
    tags: ['passaporte', 'obrigacoes'],
  },
  {
    id: 'lei-4375-1964',
    titulo: 'Lei nº 4.375/1964 — Lei do Serviço Militar',
    ementa: 'Lei do Serviço Militar.',
    arquivo: 'federal/leis-ordinarias/1964/lei-4375-1964-08-17.md',
    urn: 'urn:lex:br:federal:lei:1964-08-17;4375',
    artigos: [
      {
        ref: 'Art. 74, a',
        texto:
          'Nenhum brasileiro, entre 1º de janeiro do ano em que completar 19 (dezenove), e 31 de dezembro do ano em que completar 45 (quarenta e cinco) anos de idade, poderá, sem fazer prova de que está em dia com as suas obrigações militares: a) obter passaporte ou prorrogação de sua validade;',
      },
    ],
    impacto: 'Homens de 19 a 45 anos precisam apresentar o certificado de reservista ou de dispensa.',
    tags: ['passaporte', 'obrigacoes'],
  },
  {
    id: 'lei-8069-1990',
    titulo: 'Lei nº 8.069/1990 — Estatuto da Criança e do Adolescente',
    ementa: 'Dispõe sobre o Estatuto da Criança e do Adolescente.',
    arquivo: 'federal/leis-ordinarias/1990/lei-8069-1990-07-13.md',
    urn: 'urn:lex:br:federal:lei:1990-07-13;8069',
    artigos: [
      {
        ref: 'Art. 84',
        texto:
          'Quando se tratar de viagem ao exterior, a autorização é dispensável, se a criança ou adolescente: I - estiver acompanhado de ambos os pais ou responsável; II - viajar na companhia de um dos pais, autorizado expressamente pelo outro através de documento com firma reconhecida.',
      },
      {
        ref: 'Art. 85',
        texto:
          'Sem prévia e expressa autorização judicial, nenhuma criança ou adolescente nascido em território nacional poderá sair do País em companhia de estrangeiro residente ou domiciliado no exterior.',
      },
    ],
    impacto: 'Para quem vai mudar com filhos: pode ser preciso uma autorização com firma reconhecida ou uma autorização judicial.',
    tags: ['menores', 'documentos'],
  },
  {
    id: 'dec-8660-2016',
    titulo: 'Decreto nº 8.660/2016 — Apostila da Haia',
    ementa: 'Promulga a Convenção sobre a Eliminação da Exigência de Legalização de Documentos Públicos Estrangeiros (Haia, 1961).',
    arquivo: 'federal/decretos/2016/dec-8660-2016-01-29.md',
    urn: 'urn:lex:br:federal:decreto:2016-01-29;8660',
    artigos: [
      {
        ref: 'Art. 1º',
        texto: 'Fica promulgada a Convenção sobre a Eliminação da Exigência de Legalização de Documentos Públicos Estrangeiros, firmada em Haia, em 5 de outubro de 1961, anexa a este Decreto.',
      },
    ],
    impacto: 'Certidões, diplomas e antecedentes criminais são apostilados em cartório para valer nos países signatários.',
    tags: ['documentos'],
  },
  {
    id: 'lei-13445-2017',
    titulo: 'Lei nº 13.445/2017 — Lei de Migração',
    ementa: 'Institui a Lei de Migração.',
    arquivo: 'federal/leis-ordinarias/2017/lei-13445-2017-05-24.md',
    urn: 'urn:lex:br:federal:lei:2017-05-24;13445',
    artigos: [
      { ref: 'Art. 1º, § 1º, III', texto: 'emigrante: brasileiro que se estabelece temporária ou definitivamente no exterior;' },
      {
        ref: 'Art. 78',
        texto:
          'Todo emigrante que decida retornar ao Brasil com ânimo de residência poderá introduzir no País, com isenção de direitos de importação e de taxas aduaneiras, os bens novos ou usados que um viajante [...] puder destinar para seu uso ou consumo pessoal e profissional [...].',
      },
      {
        ref: 'Art. 79',
        texto:
          'Em caso de ameaça à paz social e à ordem pública por grave ou iminente instabilidade institucional ou de calamidade de grande proporção na natureza, deverá ser prestada especial assistência ao emigrante pelas representações brasileiras no exterior.',
      },
    ],
    impacto: 'Define seus direitos como emigrante: assistência consular e isenção na volta com bens pessoais.',
    tags: ['emigrante'],
  },
  {
    id: 'dec-9199-2017',
    titulo: 'Decreto nº 9.199/2017 — Regulamento da Lei de Migração',
    ementa: 'Regulamenta a Lei nº 13.445, de 24 de maio de 2017, que institui a Lei de Migração.',
    arquivo: 'federal/decretos/2017/dec-9199-2017-11-20.md',
    urn: 'urn:lex:br:federal:decreto:2017-11-20;9199',
    artigos: [{ ref: 'Art. 1º', texto: 'Este Decreto regulamenta a Lei de Migração, instituída pela Lei nº 13.445, de 24 de maio de 2017.' }],
    impacto: 'Detalha como a Lei de Migração é aplicada na prática.',
    tags: ['emigrante'],
  },
];
